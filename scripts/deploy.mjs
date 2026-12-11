import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = "cache-notice";
const SERVER_WAIT_MS = 15_000;
const SSH_OPTIONS = Object.freeze(["-o", "BatchMode=yes", "-o", "ConnectTimeout=10"]);
const NODE_COMMAND = "node --input-type=module - --this-device";
// The default shell of Windows OpenSSH, cmd or PowerShell, has no login shell, and only a POSIX shell prints a $HOME that starts with a slash.
const POSIX_COMMAND = `exec "$SHELL" -lc '${NODE_COMMAND}'`;
const NATIVE_WINDOWS_CLAUDE = path.join(os.homedir(), ".local", "bin", "claude.exe");
const CLAUDE = process.platform === "win32" && fs.existsSync(NATIVE_WINDOWS_CLAUDE) ? NATIVE_WINDOWS_CLAUDE : "claude";

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed (exit ${result.status}): ${(result.stderr || result.stdout || result.error?.message || "").trim()}`);
  return result.stdout.trim();
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const versionAt = (root) => readJson(path.join(root, ".claude-plugin", "plugin.json")).version;

function fastForwardCheckout(root) {
  const git = (...args) => run("git", ["-C", root, ...args]);
  const branch = git("branch", "--show-current");
  if (branch !== "main") throw new Error(`${root} is on ${branch || "a detached HEAD"}, not main`);
  if (git("status", "--porcelain", "--untracked-files=no")) throw new Error(`${root} has uncommitted changes`);
  git("fetch", "--quiet", "origin", "main");
  git("merge", "--ff-only", "--quiet", "origin/main");
  return root;
}

function updateFromMarketplace(id, marketplace, installedFile) {
  run(CLAUDE, ["plugin", "marketplace", "update", marketplace]);
  run(CLAUDE, ["plugin", "update", id]);
  return readJson(installedFile).plugins[id][0].installPath;
}

function serverVersion(data, version) {
  const file = path.join(data, "server.json");
  const deadline = Date.now() + SERVER_WAIT_MS;
  for (;;) {
    const running = fs.existsSync(file) ? readJson(file).version : null;
    if (running === version || Date.now() > deadline) return running;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
  }
}

function launcherNode(data) {
  const launcher = path.join(data, "bin", "server");
  const named = fs.existsSync(launcher) ? /^exec '([^']+)'/m.exec(fs.readFileSync(launcher, "utf8"))?.[1] : undefined;
  return named ?? process.execPath;
}

function updateThisDevice() {
  const plugins = path.join(os.homedir(), ".claude", "plugins");
  const installedFile = path.join(plugins, "installed_plugins.json");
  const ids = Object.keys(readJson(installedFile).plugins).filter((id) => id.startsWith(`${PLUGIN}@`));
  if (ids.length !== 1) throw new Error(`expected one ${PLUGIN} install, found ${ids.join(", ") || "none"}`);
  const [id] = ids;
  const marketplace = id.slice(PLUGIN.length + 1);
  const data = path.join(plugins, "data", id.replace(/[^A-Za-z0-9_-]/g, "-"));
  const before = fs.readFileSync(path.join(data, "current-root"), "utf8").trim();
  const beforeVersion = versionAt(before);
  const source = readJson(path.join(plugins, "known_marketplaces.json"))[marketplace]?.source;
  const root = source?.source === "directory" ? fastForwardCheckout(source.path) : updateFromMarketplace(id, marketplace, installedFile);
  run(launcherNode(data), [path.join(root, "dist", "session-start.mjs"), "--data", data]);
  const version = versionAt(root);
  const running = serverVersion(data, version);
  console.log(`${os.hostname()}: ${beforeVersion} → ${version} from ${root}, dashboard server ${running ? `runs ${running}` : "is not running"}`);
  if (fs.realpathSync(root) !== before) console.log(`${os.hostname()}: previous root ${before} ${fs.existsSync(before) ? "still exists" : "was removed"}`);
  if (running && running !== version) throw new Error(`the dashboard server still runs ${running} after ${SERVER_WAIT_MS / 1000} s`);
}

if (process.argv.includes("--this-device")) {
  try {
    updateThisDevice();
  } catch (error) {
    console.error(`${os.hostname()}: ${error.message}`);
    process.exit(1);
  }
} else {
  const hosts = process.argv.slice(2);
  if (!hosts.length) {
    console.error("usage: npm run deploy -- <ssh-host>...");
    process.exit(2);
  }
  const script = fs.readFileSync(fileURLToPath(import.meta.url));
  const failed = hosts.filter((host) => {
    console.log(`== ${host}`);
    const probe = spawnSync("ssh", [...SSH_OPTIONS, host, "echo $HOME"], { encoding: "utf8" });
    const result = probe.status === 0 ? spawnSync("ssh", [...SSH_OPTIONS, host, probe.stdout.trim().startsWith("/") ? POSIX_COMMAND : NODE_COMMAND], { input: script, stdio: ["pipe", "inherit", "inherit"] }) : probe;
    if (result.status === 0) return false;
    console.error(`${host}: deploy failed (${result.error?.message ?? `exit ${result.status}`}${result === probe ? `: ${probe.stderr.trim()}` : ""})`);
    return true;
  });
  process.exit(failed.length ? 1 : 0);
}
