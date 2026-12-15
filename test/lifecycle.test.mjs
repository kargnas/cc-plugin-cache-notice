import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { dataPaths } from "../src/data.mjs";
import { readCurrentRoot, shQuote, writeCurrentRoot, writeLaunchers } from "../src/launchers.mjs";
import { compareVersions, pluginVersion } from "../src/plugin.mjs";
import { createService, launchAgentPlist, SERVER_PORT, systemdUnit, windowsTask } from "../src/service.mjs";
import { startServer } from "../src/server/run.mjs";
import { sessionStart } from "../src/session.mjs";
import { ROOT, fakeRunner, tempData, tempDir } from "./helpers.mjs";

function fakeLaunchd({ loaded = false, printed = "" } = {}) {
  const state = { loaded, printed };
  const runner = fakeRunner((command, args) => {
    if (args[0] === "print") return state.loaded ? { status: 0, stdout: state.printed } : { status: 113, stdout: "" };
    if (args[0] === "bootstrap") state.loaded = true;
    if (args[0] === "bootout") state.loaded = false;
    return { status: 0 };
  });
  return { ...runner, state };
}

function fakeSystemd({ enabled = false, active = false, failing = {}, printed = "" } = {}) {
  const state = { enabled, active, printed };
  const failures = { ...failing };
  const runner = fakeRunner((command, args) => {
    const [, verb, flag] = args;
    if (verb === "cat") return state.printed ? { status: 0, stdout: state.printed } : { status: 1, stdout: "" };
    if (verb === "is-enabled") return { status: state.enabled ? 0 : 1 };
    if (verb === "is-active") return { status: state.active ? 0 : 3 };
    if (failures[verb] > 0) {
      failures[verb] -= 1;
      return { status: 1, stderr: "Failed to connect to bus" };
    }
    if (verb === "enable" && flag === "--now") Object.assign(state, { enabled: true, active: true });
    if (verb === "disable") state.enabled = false;
    if (verb === "stop") state.active = false;
    if (verb === "restart") state.active = true;
    return { status: 0 };
  });
  return { ...runner, state };
}

function systemdExecStart(unit, env) {
  const line = /^ExecStart=(.*)$/m.exec(unit)[1].replace(/%(.)/g, (match, next) => (next === "%" ? "%" : assert.fail(`systemd expands the specifier ${match}`)));
  const words = [];
  for (let index = 0; index < line.length; index += 1) {
    if (line[index] === " ") continue;
    const quote = `"'`.includes(line[index]) ? line[index++] : " ";
    let word = "";
    for (; index < line.length && line[index] !== quote; index += 1) word += line[line[index] === "\\" ? ++index : index];
    words.push(word.replace(/\$\$|\$\{(\w+)\}/g, (match, name) => (match === "$$" ? "$" : env[name] ?? "")));
  }
  return words;
}

const system = (platform, runner, home = tempDir("cache-notice-home-")) => ({ platform, home, env: {}, uid: 501, run: runner.run, wait: () => {}, node: process.execPath });

function fakeRoot(version) {
  const root = tempDir("cache-notice-root-");
  fs.mkdirSync(path.join(root, ".claude-plugin"));
  fs.writeFileSync(path.join(root, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "cache-notice", version }));
  return root;
}

test("current-root moves to the root that started the session unless the recorded root is a newer version", () => {
  const paths = tempData();
  const [older, newer, same] = [fakeRoot("0.1.0"), fakeRoot("0.2.0"), fakeRoot("0.2.0")];
  assert.deepEqual(writeCurrentRoot(paths, older), { root: older, changed: true });
  assert.equal(fs.statSync(paths.currentRoot).mode & 0o777, 0o644);
  assert.deepEqual(writeCurrentRoot(paths, older), { root: older, changed: false });
  assert.deepEqual(writeCurrentRoot(paths, newer), { root: newer, changed: true });
  assert.deepEqual(writeCurrentRoot(paths, older), { root: newer, changed: false }, "an older session does not move it back");
  assert.deepEqual(writeCurrentRoot(paths, same), { root: same, changed: true }, "the same version from another root wins");
  fs.rmSync(same, { recursive: true });
  assert.deepEqual(writeCurrentRoot(paths, older), { root: older, changed: true }, "a deleted root is replaced");
});

test("versions compare by semver precedence, so a pre-release root never replaces its release", () => {
  const ordered = ["0.1.0", "0.2.0-1", "0.2.0-alpha", "0.2.0-alpha.1", "0.2.0-alpha.beta", "0.2.0-beta", "0.2.0-beta.2", "0.2.0-beta.11", "0.2.0-rc.1", "0.2.0", "0.10.0", "1.0.0"];
  for (const [index, lower] of ordered.entries()) {
    for (const higher of ordered.slice(index + 1)) {
      assert.ok(compareVersions(lower, higher) < 0, `${lower} < ${higher}`);
      assert.ok(compareVersions(higher, lower) > 0, `${higher} > ${lower}`);
    }
  }
  assert.equal(compareVersions("0.2.0+build.5", "0.2.0"), 0);
  const paths = tempData();
  const [release, beta] = [fakeRoot("0.2.0"), fakeRoot("0.2.0-beta")];
  writeCurrentRoot(paths, release);
  assert.deepEqual(writeCurrentRoot(paths, beta), { root: release, changed: false });
});

test("launchers start the current root's code and are rewritten only when they change", () => {
  const paths = tempData();
  assert.deepEqual(writeLaunchers({ paths, node: process.execPath }), [paths.serverLauncher, paths.t3Launcher, paths.t3Relay]);
  assert.deepEqual(writeLaunchers({ paths, node: process.execPath }), []);
  for (const file of [paths.serverLauncher, paths.t3Launcher, paths.t3Relay]) assert.equal(fs.statSync(file).mode & 0o777, 0o755);
  const missing = spawnSync(paths.serverLauncher, ["--port", "1"]);
  assert.equal(missing.status, 78, "no current-root yet");
  assert.match(missing.stderr.toString(), /no usable plugin root/);
  const root = fakeRoot("0.1.0");
  fs.mkdirSync(path.join(root, "dist"));
  fs.writeFileSync(path.join(root, "dist", "server.mjs"), "console.log(JSON.stringify(process.argv.slice(2)));");
  writeCurrentRoot(paths, root);
  const started = spawnSync(paths.serverLauncher, ["--port", "1"]);
  assert.deepEqual(JSON.parse(started.stdout.toString()), ["--data", paths.data, "--port", "1"]);
});

function definedProgram(platform, file) {
  const text = fs.readFileSync(file, "utf8");
  if (platform === "linux") return systemdExecStart(text, { HOME: "/var/empty" });
  const array = /<key>ProgramArguments<\/key>\s*<array>([\s\S]*?)<\/array>/.exec(text)[1];
  return [...array.matchAll(/<string>([\s\S]*?)<\/string>/g)].map(([, value]) => value.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&"));
}

const serveStatus = (port) => ({ TCP: { [port]: { HTTPS: true } }, Web: { [`example.ts.net:${port}`]: { Handlers: { "/": { Proxy: `http://127.0.0.1:${port}` } } } } });

function fakeServiceCommands() {
  const bin = tempDir("cache-notice-bin-");
  const calls = path.join(bin, "calls");
  for (const name of ["launchctl", "systemctl", "schtasks"]) fs.writeFileSync(path.join(bin, name), `#!/bin/sh\nprintf '%s\\n' "${name} $*" >> ${shQuote(calls)}\n`, { mode: 0o755 });
  const status = JSON.stringify(serveStatus(SERVER_PORT), null, 2);
  fs.writeFileSync(path.join(bin, "tailscale"), `#!/bin/sh\nprintf '%s\\n' "tailscale $* (TAILSCALE_BE_CLI=$TAILSCALE_BE_CLI)" >> ${shQuote(calls)}\nif [ "$*" = "serve status --json" ]; then printf '%s\\n' ${shQuote(status)}; fi\n`, { mode: 0o755 });
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` };
  delete env.TAILSCALE_BE_CLI;
  return { env, calls: () => (fs.existsSync(calls) ? fs.readFileSync(calls, "utf8").trim().split("\n") : []) };
}

test("the service runs the stable launcher into server.log, restarts it only after a failure, and removes itself and its tailscale serve entry once the data directory is gone", () => {
  const serveOff = ["tailscale serve status --json (TAILSCALE_BE_CLI=1)", `tailscale serve --https=${SERVER_PORT} off (TAILSCALE_BE_CLI=1)`];
  for (const [platform, runner, removal] of [
    ["darwin", fakeLaunchd(), [...serveOff, "launchctl bootout gui/501/as.kargn.cache-notice"]],
    ["linux", fakeSystemd(), [...serveOff, "systemctl --user disable cache-notice.service", "systemctl --user daemon-reload"]],
  ]) {
    const paths = dataPaths(path.join(tempDir(), `data \${HOME} 100% it's "a&b"`));
    const sys = system(platform, runner);
    sessionStart({ paths, root: ROOT, system: sys });
    const { file } = createService({ ...sys, paths });
    const definition = fs.readFileSync(file, "utf8");
    if (platform === "darwin") assert.match(definition, /<key>KeepAlive<\/key>\s*<dict>\s*<key>SuccessfulExit<\/key><false\/>\s*<\/dict>/);
    else assert.match(definition, /^Restart=on-failure$/m);
    const [command, ...args] = definedProgram(platform, file);
    const commands = fakeServiceCommands();
    const run = () => spawnSync(command, args, { env: commands.env, encoding: "utf8" });

    fs.writeFileSync(paths.serverLauncher, "#!/bin/sh\necho listening\necho 'the port is taken' >&2\nexit 1\n");
    assert.equal(run().status, 1, `${platform}: a server that cannot start exits non-zero, so it is retried`);
    assert.equal(fs.readFileSync(paths.log, "utf8"), "listening\nthe port is taken\n", platform);

    fs.rmSync(paths.data, { recursive: true });
    const removed = run();
    assert.equal(removed.status, 0, `${platform}: ${removed.stderr}`);
    assert.deepEqual(commands.calls(), removal, platform);
    assert.equal(fs.existsSync(file), false, platform);
    assert.equal(fs.existsSync(paths.data), false, `${platform}: nothing recreates the data directory`);
  }
});

const SID = "S-1-5-21-1000-2000-3000-1001";

function fakeTaskScheduler() {
  const state = { xml: null, encodings: [], scripts: [] };
  const runner = fakeRunner((command, args) => {
    if (command === "whoami") return { stdout: `"host\\user","${SID}"\r\n` };
    if (command === "powershell.exe") {
      state.scripts.push(Buffer.from(args.at(-1), "base64").toString("utf16le"));
      return { status: 0 };
    }
    if (args[0] === "/Query") return state.xml === null ? { status: 1 } : { stdout: state.xml };
    if (args[0] === "/Create") {
      const bytes = fs.readFileSync(args[args.indexOf("/XML") + 1]);
      state.encodings.push(bytes.subarray(0, 2).toString("hex"));
      state.xml = bytes.subarray(2).toString("utf16le");
    }
    if (args[0] === "/Delete") state.xml = null;
    return { status: 0 };
  });
  return { ...runner, state, verbs: () => runner.calls.map((call) => call.split(" ").slice(0, 2).join(" ")) };
}

function taskAction(xml) {
  const text = /<Arguments>(.*)<\/Arguments>/.exec(xml)[1].replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  return [...text.matchAll(/"([^"]*)"|(\S+)/g)].map(([, quoted, plain]) => quoted ?? plain);
}

test("on Windows SessionStart registers a logon task in UTF-16, starts it when no server runs, restarts old code, and converges", () => {
  const paths = tempData();
  const scheduler = fakeTaskScheduler();
  const sys = system("win32", scheduler);
  const start = (overrides = {}) => {
    scheduler.calls.length = 0;
    return sessionStart({ paths, root: ROOT, system: { ...sys, ...overrides } });
  };
  assert.equal(start(), "registered");
  assert.deepEqual(scheduler.verbs(), ["whoami /user", "schtasks /Query", "schtasks /Create", "schtasks /Run"]);
  assert.deepEqual(scheduler.state.encodings, ["fffe"], "schtasks reads the task file only in UTF-16");
  assert.equal(scheduler.state.xml, windowsTask({ paths, sid: SID, node: process.execPath }).xml);
  assert.match(scheduler.state.xml, new RegExp(`<LogonTrigger>\\s*<UserId>${SID}</UserId>`));
  assert.ok(scheduler.state.xml.includes(`(A;;FA;;;${SID})</SecurityDescriptor>`), "the unelevated server may delete a task that an elevated session registered");
  assert.deepEqual(fs.readdirSync(paths.data).filter((name) => name.includes("task.xml")), [], "the task file is removed after registering");
  assert.equal(fs.existsSync(paths.bin), false, "Windows needs no shell launchers");

  assert.equal(start(), "started", "registered, but no server runs");
  assert.deepEqual(scheduler.verbs(), ["whoami /user", "schtasks /Query", "schtasks /Run"]);
  fs.writeFileSync(paths.serverState, JSON.stringify({ pid: process.pid, root: ROOT, version: pluginVersion(ROOT) }));
  assert.equal(start(), "unchanged");
  assert.deepEqual(scheduler.verbs(), ["whoami /user", "schtasks /Query"]);
  assert.equal(start({ node: "C:\\Program Files\\nodejs\\node.exe" }), "updated", "another node rewrites the task and leaves the running server alone");
  assert.deepEqual(scheduler.verbs(), ["whoami /user", "schtasks /Query", "schtasks /Create"]);
  scheduler.state.xml = null;
  assert.equal(start(), "registered", "task deleted while the server runs");
  assert.deepEqual(scheduler.verbs(), ["whoami /user", "schtasks /Query", "schtasks /Create"]);

  fs.writeFileSync(paths.serverState, JSON.stringify({ pid: process.pid, root: "C:\\an\\older\\root" }));
  assert.equal(start(), "restarted");
  assert.deepEqual(scheduler.verbs(), ["whoami /user", "schtasks /Query", "powershell.exe -NoProfile", "schtasks /Run"]);
  const [stop] = scheduler.state.scripts;
  assert.ok(stop.includes(`ProcessId = ${process.pid}'`) && stop.includes(`.Contains('${paths.data}')`), stop);
  assert.equal(fs.existsSync(paths.serverState), false, "a stopped server cannot remove server.json, and its process ID may be reused");

  fs.writeFileSync(paths.serverState, JSON.stringify({ pid: process.pid, root: ROOT, version: pluginVersion(ROOT) }));
  fs.writeFileSync(paths.settings, JSON.stringify({ server: { autoStart: false } }));
  assert.equal(start(), "unregistered");
  assert.deepEqual(scheduler.verbs(), ["schtasks /Query", "schtasks /Delete", "powershell.exe -NoProfile"]);
  assert.equal(scheduler.state.xml, null);
  assert.equal(fs.existsSync(paths.serverState), false);
  assert.equal(start(), "unregistered");
  assert.deepEqual(scheduler.verbs(), ["schtasks /Query"], "nothing left to remove");
});

test("the Windows task runs the current root's server with --log, logs why it cannot, and removes its tailscale serve entry and itself once the data directory is gone", () => {
  const paths = dataPaths(path.join(tempDir(), "data 100% it's a&b"));
  const [headless, node, flag, code, data] = taskAction(windowsTask({ paths, sid: SID, node: process.execPath }).xml);
  assert.deepEqual([headless, node, flag, data], ["--headless", process.execPath, "-e", paths.data]);
  const commands = fakeServiceCommands();
  const run = () => spawnSync(process.execPath, ["-e", code, data], { env: commands.env, encoding: "utf8" });

  const root = fakeRoot("0.1.0");
  writeCurrentRoot(paths, root);
  assert.equal(run().status, 78, "no dist/server.mjs in the root");
  assert.match(fs.readFileSync(paths.log, "utf8"), /^cache-notice: no usable plugin root in .*current-root\n$/);
  fs.mkdirSync(path.join(root, "dist"));
  fs.writeFileSync(path.join(root, "dist", "server.mjs"), 'throw new Error("broken build");\n');
  assert.equal(run().status, 1);
  assert.match(fs.readFileSync(paths.log, "utf8"), /Error: broken build/);
  const argvFile = path.join(root, "argv.json");
  fs.writeFileSync(path.join(root, "dist", "server.mjs"), `import fs from "node:fs";\nfs.writeFileSync(${JSON.stringify(argvFile)}, JSON.stringify(process.argv.slice(2)));\n`);
  assert.equal(run().status, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(argvFile, "utf8")), ["--data", paths.data, "--log", paths.log]);
  assert.deepEqual(commands.calls(), []);

  fs.rmSync(paths.data, { recursive: true });
  const removed = run();
  assert.equal(removed.status, 0, removed.stderr);
  assert.deepEqual(commands.calls(), ["tailscale serve status --json (TAILSCALE_BE_CLI=)", `tailscale serve --https=${SERVER_PORT} off (TAILSCALE_BE_CLI=)`, "schtasks /Delete /TN as.kargn.cache-notice /F"]);
  assert.equal(fs.existsSync(paths.data), false, "nothing recreates the data directory");
});

test("on Windows the task belongs to the data directory named in its description, and self-cleanup only deletes the task", () => {
  const mine = tempData();
  const other = tempData();
  const scheduler = fakeTaskScheduler();
  const sys = system("win32", scheduler);
  scheduler.state.xml = windowsTask({ paths: other, sid: SID, node: process.execPath }).xml;
  assert.equal(createService({ ...sys, paths: mine }).owned(), false);
  const service = createService({ ...sys, paths: other });
  assert.equal(service.owned(), true);
  fs.mkdirSync(other.data, { recursive: true });
  fs.writeFileSync(other.serverState, JSON.stringify({ pid: process.pid, root: ROOT }));
  scheduler.calls.length = 0;
  service.unregister({ self: true });
  assert.deepEqual(scheduler.verbs(), ["schtasks /Query", "schtasks /Delete"], "the exiting server is not stopped from outside");
  assert.equal(service.owned(), false);
  scheduler.calls.length = 0;
  service.unregister({ self: true });
  assert.deepEqual(scheduler.verbs(), ["schtasks /Query"]);
});

test("SessionStart registers the launchd job once, repairs a half-finished registration, and changes nothing when run again", () => {
  const paths = tempData();
  const launchd = fakeLaunchd();
  const sys = system("darwin", launchd);
  const service = createService({ ...sys, paths });
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "registered");
  assert.equal(readCurrentRoot(paths), ROOT);
  assert.equal(fs.readFileSync(service.file, "utf8"), launchAgentPlist({ paths, file: service.file, uid: 501 }));
  assert.ok(launchd.calls.includes(`launchctl bootstrap gui/501 ${service.file}`));
  launchd.calls.length = 0;
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unchanged");
  assert.deepEqual(launchd.calls, ["launchctl print gui/501/as.kargn.cache-notice"]);

  launchd.state.loaded = false;
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "registered", "plist written but never bootstrapped");
  fs.rmSync(service.file);
  launchd.calls.length = 0;
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "reloaded", "job loaded but plist deleted");
  assert.deepEqual(launchd.calls.filter((call) => !call.includes(" print ")), ["launchctl bootout gui/501/as.kargn.cache-notice", `launchctl bootstrap gui/501 ${service.file}`]);
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unchanged");
});

test("SessionStart restarts a server that runs an older root, and unregisters the service when automatic start is off", () => {
  const paths = tempData();
  const launchd = fakeLaunchd();
  const sys = system("darwin", launchd);
  sessionStart({ paths, root: ROOT, system: sys });
  fs.writeFileSync(paths.serverState, JSON.stringify({ pid: process.pid, root: "/an/older/root" }));
  launchd.calls.length = 0;
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "restarted");
  assert.ok(launchd.calls.includes("launchctl kickstart -k gui/501/as.kargn.cache-notice"));
  fs.writeFileSync(paths.serverState, JSON.stringify({ pid: process.pid, root: ROOT, version: "0.0.1" }));
  launchd.calls.length = 0;
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "restarted", "same root, updated in place");
  assert.ok(launchd.calls.includes("launchctl kickstart -k gui/501/as.kargn.cache-notice"));
  fs.writeFileSync(paths.serverState, JSON.stringify({ pid: process.pid, root: ROOT, version: pluginVersion(ROOT) }));
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unchanged");

  fs.writeFileSync(paths.settings, JSON.stringify({ server: { autoStart: false } }));
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unregistered");
  assert.equal(fs.existsSync(createService({ ...sys, paths }).file), false);
  assert.equal(launchd.state.loaded, false);
  launchd.calls.length = 0;
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unregistered");
  assert.deepEqual(launchd.calls, ["launchctl print gui/501/as.kargn.cache-notice"], "nothing left to remove");
});

test("on Linux the systemd user unit converges the same way", () => {
  const paths = tempData();
  const systemd = fakeSystemd();
  const sys = system("linux", systemd);
  const service = createService({ ...sys, paths });
  assert.equal(service.file, path.join(sys.home, ".config", "systemd", "user", "cache-notice.service"));
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "registered");
  assert.ok(systemd.calls.includes("systemctl --user enable --now cache-notice.service"));
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unchanged");
  systemd.state.active = false;
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "registered", "enabled but stopped");
  fs.writeFileSync(service.file, "stale");
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "reloaded");
  assert.equal(fs.readFileSync(service.file, "utf8"), systemdUnit({ paths, file: service.file }));
  fs.writeFileSync(paths.settings, JSON.stringify({ server: { autoStart: false } }));
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unregistered");
  assert.deepEqual({ enabled: systemd.state.enabled, active: systemd.state.active }, { enabled: false, active: false });
  assert.equal(fs.existsSync(service.file), false);
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unregistered");
});

test("SessionStart enables a systemd unit that runs but is disabled, and restarts its server when it runs an older root", () => {
  const paths = tempData();
  const systemd = fakeSystemd();
  const sys = system("linux", systemd);
  sessionStart({ paths, root: ROOT, system: sys });
  systemd.state.enabled = false;
  fs.writeFileSync(paths.serverState, JSON.stringify({ pid: process.pid, root: "/an/older/root" }));
  systemd.calls.length = 0;
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "restarted");
  assert.equal(systemd.state.enabled, true);
  assert.ok(systemd.calls.includes("systemctl --user restart cache-notice.service"), systemd.calls.join(", "));
});

test("SessionStart with a broken settings file logs the reason to server.log and exits 0 without output", () => {
  for (const broken of ["{", JSON.stringify({ staleKey: true })]) {
    const paths = tempData();
    fs.mkdirSync(paths.data, { recursive: true });
    fs.writeFileSync(paths.settings, broken);
    const commands = fakeServiceCommands();
    const result = spawnSync(process.execPath, [path.join(ROOT, "src", "session-start.mjs"), "--data", paths.data], { env: { ...commands.env, HOME: tempDir("cache-notice-home-") }, encoding: "utf8" });
    assert.equal(result.status, 0, broken);
    assert.equal(result.stdout, "", broken);
    assert.equal(result.stderr, "", broken);
    assert.match(fs.readFileSync(paths.log, "utf8"), /SessionStart hook: (SyntaxError|SettingsError)/, broken);
    assert.deepEqual(commands.calls(), [], broken);
  }
});

test("on other platforms SessionStart records the root and runs no command", () => {
  const paths = tempData();
  const runner = fakeRunner();
  assert.equal(sessionStart({ paths, root: ROOT, system: system("freebsd", runner) }), "unsupported");
  assert.equal(readCurrentRoot(paths), ROOT);
  assert.equal(fs.existsSync(paths.bin), false);
  assert.deepEqual(runner.calls, []);
});

test("the server removes its tailscale serve entry and its own launchd job, then exits, when the data directory is deleted", async () => {
  const paths = tempData();
  const serve = { port: null };
  const launchd = fakeLaunchd({ loaded: true });
  const tailscale = (command, args) => {
    if (args.join(" ") === "serve status --json") return { status: 0, stdout: JSON.stringify(serve.port ? serveStatus(serve.port) : {}) };
    if (args[0] === "serve") serve.port = null;
    return { status: 0, stdout: "" };
  };
  const run = (command, args, options) => (command === "tailscale" ? (launchd.calls.push(`tailscale ${args.join(" ")}`), tailscale(command, args)) : launchd.run(command, args, options));
  const sys = { ...system("darwin", launchd), run };
  sessionStart({ paths, root: ROOT, system: sys });
  let gone;
  const exited = new Promise((resolve) => {
    gone = resolve;
  });
  const running = await startServer({ paths, root: ROOT, port: 0, system: sys, pollMs: 30, onGone: gone });
  assert.equal(JSON.parse(fs.readFileSync(paths.serverState, "utf8")).pid, process.pid);
  serve.port = running.port;
  launchd.calls.length = 0;
  fs.rmSync(paths.data, { recursive: true });
  await exited;
  assert.equal(fs.existsSync(createService({ ...sys, paths }).file), false);
  assert.deepEqual(launchd.calls, [
    "tailscale serve status --json",
    `tailscale serve --https=${running.port} off`,
    "launchctl print gui/501/as.kargn.cache-notice",
    "launchctl bootout gui/501/as.kargn.cache-notice (detached)",
  ]);
  assert.equal(serve.port, null);
  await assert.rejects(fetch(`http://127.0.0.1:${running.port}/`), /fetch failed/);
});

test("a server whose data directory loses current-root leaves alone a service that another data directory registered", async () => {
  const owner = tempData();
  const launchd = fakeLaunchd();
  const run = (command, args, options) => (command === "tailscale" ? (launchd.calls.push(`tailscale ${args.join(" ")}`), { status: 0, stdout: "{}" }) : launchd.run(command, args, options));
  const sys = { ...system("darwin", launchd), run };
  sessionStart({ paths: owner, root: ROOT, system: sys });
  const service = createService({ ...sys, paths: owner });
  const registered = fs.readFileSync(service.file, "utf8");

  const scratch = tempData();
  writeCurrentRoot(scratch, ROOT);
  const logged = [];
  let gone;
  const exited = new Promise((resolve) => {
    gone = resolve;
  });
  const running = await startServer({ paths: scratch, root: ROOT, port: 0, system: sys, pollMs: 30, onGone: gone, log: (line) => logged.push(line) });
  launchd.calls.length = 0;
  fs.rmSync(scratch.currentRoot);
  await exited;
  assert.equal(fs.readFileSync(service.file, "utf8"), registered);
  assert.equal(launchd.state.loaded, true);
  assert.deepEqual(launchd.calls, []);
  assert.ok(logged.some((line) => line.includes("left alone")), logged.join("\n"));
  await assert.rejects(fetch(`http://127.0.0.1:${running.port}/`), /fetch failed/);
});

test("the service belongs to a data directory only when its registration runs that data directory's launcher, also after the file is gone", () => {
  for (const [platform, runner, register] of [
    ["darwin", fakeLaunchd({ loaded: true }), (paths, file) => launchAgentPlist({ paths, file, uid: 501 })],
    ["linux", fakeSystemd({ enabled: true, active: true }), (paths, file) => systemdUnit({ paths, file })],
  ]) {
    const mine = tempData();
    const other = tempData();
    const sys = system(platform, runner);
    const service = createService({ ...sys, paths: mine });
    fs.mkdirSync(path.dirname(service.file), { recursive: true });
    fs.writeFileSync(service.file, register(other, service.file));
    assert.equal(service.owned(), false, `${platform}: registered by another data directory`);
    assert.equal(createService({ ...sys, paths: other }).owned(), true, platform);
    fs.rmSync(service.file);
    runner.state.printed = register(mine, service.file);
    assert.equal(service.owned(), true, `${platform}: file removed, job still loaded`);
    runner.state.printed = "";
    assert.equal(service.owned(), false, `${platform}: nothing registered`);
  }
});

test("a self-cleanup step that fails is logged and tried again on the next check", async () => {
  const paths = tempData();
  const systemd = fakeSystemd({ failing: { disable: 1 } });
  const sys = system("linux", systemd);
  sessionStart({ paths, root: ROOT, system: sys });
  const logged = [];
  let gone;
  const exited = new Promise((resolve) => {
    gone = resolve;
  });
  const running = await startServer({ paths, root: ROOT, port: 0, system: sys, pollMs: 30, onGone: gone, log: (line) => logged.push(line) });
  try {
    systemd.calls.length = 0;
    fs.rmSync(paths.data, { recursive: true });
    await Promise.race([exited, sleep(2_000, null, { ref: false }).then(() => assert.fail("the server did not finish its cleanup"))]);
    const cleanup = logged.filter((line) => line.includes("self-cleanup"));
    assert.equal(cleanup.length, 1);
    assert.match(cleanup[0], /systemctl disable failed \(exit 1\): Failed to connect to bus/);
    assert.equal(systemd.calls.filter((call) => call === "systemctl --user disable cache-notice.service").length, 2);
    assert.equal(fs.existsSync(createService({ ...sys, paths }).file), false);
    await assert.rejects(fetch(`http://127.0.0.1:${running.port}/`), /fetch failed/);
  } finally {
    await running.stop();
  }
});

test("self-cleanup removes only what is still there, so a second run changes nothing", () => {
  const paths = tempData();
  for (const [platform, runner, stopCall] of [
    ["darwin", fakeLaunchd({ loaded: true }), "launchctl bootout gui/501/as.kargn.cache-notice (detached)"],
    ["linux", fakeSystemd({ enabled: true, active: true }), "systemctl --user stop cache-notice.service (detached)"],
  ]) {
    const service = createService({ ...system(platform, runner), paths });
    fs.mkdirSync(path.dirname(service.file), { recursive: true });
    fs.writeFileSync(service.file, "registered");
    service.unregister({ self: true });
    assert.ok(runner.calls.includes(stopCall), platform);
    assert.equal(fs.existsSync(service.file), false, platform);
    if (platform === "darwin") runner.state.loaded = false;
    else runner.state.active = false;
    runner.calls.length = 0;
    service.unregister({ self: true });
    assert.ok(runner.calls.every((call) => /print|is-enabled|is-active/.test(call)), `${platform}: ${runner.calls.join(", ")}`);
  }
});
