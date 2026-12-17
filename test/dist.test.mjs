import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { pluginVersion } from "../src/plugin.mjs";
import { MINUTE, ROOT, T0, entry, tempData, tempDir, transcript, userLine } from "./helpers.mjs";

const dist = (name) => path.join(ROOT, "dist", name);

function fakeServiceTools() {
  const bin = tempDir("cache-notice-bin-");
  const log = path.join(bin, "calls.log");
  const script = `#!/bin/sh\necho "$(basename "$0") $*" >> "${log}"\ncase "$1 $2" in print*|"--user is-"*) exit 3 ;; esac\nexit 0\n`;
  for (const name of ["launchctl", "systemctl"]) fs.writeFileSync(path.join(bin, name), script, { mode: 0o755 });
  return { bin, calls: () => (fs.existsSync(log) ? fs.readFileSync(log, "utf8").trim().split("\n") : []) };
}

test("package.json lists no runtime dependencies, so Claude Code has nothing to install into the cached plugin", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(manifest.dependencies, undefined);
});

test("the bundled hook prints the cache line", () => {
  const paths = tempData();
  const file = transcript([userLine("p1", T0, "x"), entry("msg_a", T0 + MINUTE, { read: 0, write: 200_000 })]);
  fs.mkdirSync(paths.data, { recursive: true });
  fs.writeFileSync(paths.settings, JSON.stringify({ responseLines: "all" }));
  const result = spawnSync("node", [dist("hook.mjs"), "--data", paths.data], { input: JSON.stringify({ hook_event_name: "Stop", transcript_path: file, prompt_id: "p1" }) });
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).systemMessage, "🟡 0% ｜ 📥 0 ｜ ✍️ 200,000 ｜ ⏳ 1h ｜ opus-5-5 ｜ low hit: no earlier cache");
});

test("the bundled SessionStart records the root, writes launchers, registers the service, and prints nothing", () => {
  const paths = tempData();
  const home = tempDir("cache-notice-home-");
  const tools = fakeServiceTools();
  const env = { ...process.env, HOME: home, PATH: `${tools.bin}:/usr/bin:/bin` };
  delete env.XDG_CONFIG_HOME;
  const result = spawnSync(process.execPath, [dist("session-start.mjs"), "--data", paths.data], { env, input: JSON.stringify({ session_id: "sess-dist", cwd: "/tmp/demo-project", model: "claude-opus-5-5" }) });
  assert.equal(result.status, 0, result.stderr.toString());
  assert.equal(result.stdout.toString(), "");
  assert.equal(fs.readFileSync(paths.currentRoot, "utf8").trim(), ROOT);
  assert.ok(fs.statSync(paths.serverLauncher).mode & 0o100);
  assert.equal(fs.existsSync(paths.log), false, result.stderr.toString());
  assert.equal(JSON.parse(fs.readFileSync(path.join(paths.sessions, "sess-dist.meta.json"), "utf8")).project, "demo-project");
  const registered = process.platform === "darwin" ? "launchctl bootstrap" : "systemctl --user enable --now cache-notice.service";
  assert.ok(tools.calls().some((call) => call.startsWith(registered)), tools.calls().join("\n"));
});

test("the bundled server serves the built page under its key and exits 0 on SIGTERM", async () => {
  const paths = tempData();
  const server = spawn(process.execPath, [dist("server.mjs"), "--data", paths.data, "--port", "0"], { stdio: ["ignore", "pipe", "pipe"] });
  const port = await new Promise((resolve, reject) => {
    server.stdout.on("data", (chunk) => {
      const match = /listening on 127\.0\.0\.1:(\d+)/.exec(chunk.toString());
      if (match) resolve(Number(match[1]));
    });
    server.on("exit", (code) => reject(new Error(`server exited with ${code}`)));
  });
  const { urlKey } = JSON.parse(fs.readFileSync(paths.device, "utf8"));
  const base = `http://127.0.0.1:${port}/${urlKey}/`;
  try {
    const page = await (await fetch(base)).text();
    const assets = [...page.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map((match) => match[1]);
    assert.ok(assets.some((asset) => asset.endsWith(".js")) && assets.some((asset) => asset.endsWith(".css")), page);
    for (const asset of assets) assert.equal((await fetch(`${base}${asset}`)).status, 200, asset);
    assert.equal((await (await fetch(`${base}api/status`)).json()).version, pluginVersion(ROOT));
    assert.equal((await (await fetch(`http://127.0.0.1:${port}/peer/v1/hello`)).json()).app, "cache-notice");
    assert.equal(JSON.parse(fs.readFileSync(paths.serverState, "utf8")).port, port);
  } finally {
    const exited = new Promise((resolve) => server.on("exit", resolve));
    server.kill("SIGTERM");
    assert.equal(await exited, 0);
  }
  assert.equal(fs.existsSync(paths.serverState), false);
});

test("the bundled server writes its log lines to the --log file, also when it cannot start", async () => {
  const paths = tempData();
  const server = spawn(process.execPath, [dist("server.mjs"), "--data", paths.data, "--port", "0", "--log", paths.log], { stdio: ["ignore", "pipe", "pipe"] });
  const output = [];
  for (const stream of [server.stdout, server.stderr]) stream.on("data", (chunk) => output.push(chunk));
  const listening = /listening on 127\.0\.0\.1:(\d+)/;
  let port;
  for (let waited = 0; !port && waited < 10_000; waited += 50) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    port = Number(listening.exec(fs.existsSync(paths.log) ? fs.readFileSync(paths.log, "utf8") : "")?.[1]) || undefined;
  }
  try {
    assert.ok(port, "the log names the port");
    const second = spawnSync(process.execPath, [dist("server.mjs"), "--data", paths.data, "--port", String(port), "--log", paths.log], { encoding: "utf8" });
    assert.equal(second.status, 1);
    assert.equal(second.stdout + second.stderr, "");
    assert.match(fs.readFileSync(paths.log, "utf8"), new RegExp(`could not start on 127\\.0\\.0\\.1:${port}: .*EADDRINUSE`));
  } finally {
    const exited = new Promise((resolve) => server.on("exit", resolve));
    server.kill("SIGTERM");
    assert.equal(await exited, 0);
  }
  assert.equal(Buffer.concat(output).toString(), "", "nothing goes to the console");

  const gone = spawn(process.execPath, [dist("server.mjs"), "--data", tempData().data, "--port", "0", "--log", path.join(tempDir(), "removed", "server.log")], { stdio: ["ignore", "pipe", "pipe"] });
  const exited = new Promise((resolve) => gone.on("exit", resolve));
  await new Promise((resolve, reject) => {
    gone.stdout.on("data", (chunk) => /listening on 127\.0\.0\.1:\d+/.test(chunk.toString()) && resolve());
    gone.on("exit", (code) => reject(new Error(`server exited with ${code}`)));
  });
  gone.kill("SIGTERM");
  assert.equal(await exited, 0, "a log file whose folder was removed, as during an uninstall, sends the lines to the console");
});

test("the bundled CLI answers on the given data directory", () => {
  const paths = tempData();
  const result = spawnSync(process.execPath, [dist("cli.mjs"), "--data", paths.data, "dashboard", "url"], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.equal(result.stdout.trim(), "The dashboard has no address yet. Run /cache-notice:dashboard to start it.");
  assert.equal(spawnSync(process.execPath, [dist("cli.mjs"), "dashboard"]).status, 2);
});
