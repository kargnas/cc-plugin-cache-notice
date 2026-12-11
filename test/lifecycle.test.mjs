import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { readCurrentRoot, writeCurrentRoot, writeLaunchers } from "../src/launchers.mjs";
import { createService, launchAgentPlist, systemdUnit } from "../src/service.mjs";
import { startServer } from "../src/server/run.mjs";
import { sessionStart } from "../src/session.mjs";
import { ROOT, fakeRunner, tempData, tempDir } from "./helpers.mjs";

function fakeLaunchd({ loaded = false } = {}) {
  const state = { loaded };
  const runner = fakeRunner((command, args) => {
    if (args[0] === "print") return { status: state.loaded ? 0 : 113 };
    if (args[0] === "bootstrap") state.loaded = true;
    if (args[0] === "bootout") state.loaded = false;
    return { status: 0 };
  });
  return { ...runner, state };
}

function fakeSystemd({ enabled = false, active = false, failing = {} } = {}) {
  const state = { enabled, active };
  const failures = { ...failing };
  const runner = fakeRunner((command, args) => {
    const [, verb, flag] = args;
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

test("launchers start the current root's code and are rewritten only when they change", () => {
  const paths = tempData();
  assert.deepEqual(writeLaunchers({ paths, node: process.execPath }), [paths.serverLauncher, paths.t3Launcher]);
  assert.deepEqual(writeLaunchers({ paths, node: process.execPath }), []);
  for (const file of [paths.serverLauncher, paths.t3Launcher]) assert.equal(fs.statSync(file).mode & 0o777, 0o755);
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

test("the launchd job and the systemd unit run the stable launcher and log to server.log", () => {
  const paths = tempData();
  const plist = launchAgentPlist({ ...paths, serverLauncher: "/data/a&b/bin/server" });
  assert.match(plist, /<key>Label<\/key><string>as\.kargn\.cache-notice<\/string>/);
  assert.match(plist, /<array><string>\/data\/a&amp;b\/bin\/server<\/string><\/array>/);
  assert.match(plist, /<key>RunAtLoad<\/key><true\/>\n  <key>KeepAlive<\/key><true\/>/);
  assert.ok(plist.includes(`<key>StandardErrorPath</key><string>${paths.log}</string>`));
  const unit = systemdUnit({ ...paths, serverLauncher: "/data/my dir/100%/${HOME}/bin/server", log: "/data/my dir/server.log" });
  assert.deepEqual(systemdExecStart(unit, { HOME: "/var/empty" }), ["/data/my dir/100%/${HOME}/bin/server"]);
  assert.match(unit, /^Restart=always$/m);
  assert.match(unit, /^StandardOutput=append:\/data\/my dir\/server\.log$/m);
  assert.match(unit, /^WantedBy=default\.target$/m);
});

test("SessionStart registers the launchd job once, repairs a half-finished registration, and changes nothing when run again", () => {
  const paths = tempData();
  const launchd = fakeLaunchd();
  const sys = system("darwin", launchd);
  const service = createService({ ...sys, paths });
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "registered");
  assert.equal(readCurrentRoot(paths), ROOT);
  assert.equal(fs.readFileSync(service.file, "utf8"), launchAgentPlist(paths));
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
  fs.writeFileSync(paths.serverState, JSON.stringify({ pid: process.pid, root: ROOT }));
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
  assert.equal(fs.readFileSync(service.file, "utf8"), systemdUnit(paths));
  fs.writeFileSync(paths.settings, JSON.stringify({ server: { autoStart: false } }));
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unregistered");
  assert.deepEqual(systemd.state, { enabled: false, active: false });
  assert.equal(fs.existsSync(service.file), false);
  assert.equal(sessionStart({ paths, root: ROOT, system: sys }), "unregistered");
});

test("on other platforms SessionStart records the root and runs no command", () => {
  const paths = tempData();
  const runner = fakeRunner();
  assert.equal(sessionStart({ paths, root: ROOT, system: system("win32", runner) }), "unsupported");
  assert.equal(readCurrentRoot(paths), ROOT);
  assert.equal(fs.existsSync(paths.bin), false);
  assert.deepEqual(runner.calls, []);
});

test("the server removes its own launchd job and exits when the data directory is deleted", async () => {
  const paths = tempData();
  const launchd = fakeLaunchd({ loaded: true });
  const sys = system("darwin", launchd);
  sessionStart({ paths, root: ROOT, system: sys });
  let gone;
  const exited = new Promise((resolve) => {
    gone = resolve;
  });
  const running = await startServer({ paths, root: ROOT, port: 0, system: sys, pollMs: 30, onGone: gone });
  assert.equal(JSON.parse(fs.readFileSync(paths.serverState, "utf8")).pid, process.pid);
  launchd.calls.length = 0;
  fs.rmSync(paths.data, { recursive: true });
  await exited;
  assert.equal(fs.existsSync(createService({ ...sys, paths }).file), false);
  assert.deepEqual(launchd.calls, ["launchctl print gui/501/as.kargn.cache-notice", "launchctl bootout gui/501/as.kargn.cache-notice (detached)"]);
  await assert.rejects(fetch(`http://127.0.0.1:${running.port}/`), /fetch failed/);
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
    assert.equal(logged.length, 1);
    assert.match(logged[0], /systemctl disable failed \(exit 1\): Failed to connect to bus/);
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
