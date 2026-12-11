import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { writeCurrentRoot, writeLaunchers } from "../src/launchers.mjs";
import { installT3, t3Paths, t3Status, t3WrapperScript, uninstallT3, withWrapper } from "../src/t3.mjs";
import { ROOT, tempData, tempDir } from "./helpers.mjs";

const T3_SETTINGS = {
  providerInstances: {
    plain: { driver: "claudeAgent", config: {} },
    empty: { driver: "claudeAgent", config: { binaryPath: "" } },
    named: { driver: "claudeAgent", displayName: "Named", config: { binaryPath: "claude", environment: [{ name: "A", value: "1" }] } },
    custom: { driver: "claudeAgent", config: { binaryPath: "/usr/local/bin/other-claude" } },
    off: { driver: "claudeAgent", enabled: false, config: {} },
    codex: { driver: "codex", config: {} },
  },
  theme: "dark",
};

function t3Home(settings = T3_SETTINGS) {
  const home = tempDir("cache-notice-home-");
  const { settings: file } = t3Paths(home);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(settings), { mode: 0o640 });
  return home;
}

const readT3 = (home) => JSON.parse(fs.readFileSync(t3Paths(home).settings, "utf8"));

test("only enabled Claude instances that run the default claude are switched to the wrapper", () => {
  const { settings, changed, skipped } = withWrapper(T3_SETTINGS, "/w");
  assert.deepEqual(changed, [{ id: "plain", previous: null }, { id: "empty", previous: "" }, { id: "named", previous: "claude" }]);
  assert.deepEqual(skipped, ["custom"]);
  assert.equal(settings.providerInstances.named.config.binaryPath, "/w");
  assert.deepEqual(settings.providerInstances.named.config.environment, [{ name: "A", value: "1" }]);
  assert.deepEqual(settings.providerInstances.off, T3_SETTINGS.providerInstances.off);
  assert.equal(settings.theme, "dark");
  assert.deepEqual(withWrapper(settings, "/w").changed, []);
});

test("T3 install converges when run twice, and uninstall restores each binary path exactly", () => {
  const paths = tempData();
  const home = t3Home();
  const first = installT3({ home, paths });
  assert.deepEqual(first.changed, ["plain", "empty", "named"]);
  const { wrapper, settings } = t3Paths(home);
  assert.equal(fs.readFileSync(wrapper, "utf8"), t3WrapperScript(paths));
  assert.equal(fs.statSync(wrapper).mode & 0o777, 0o755);
  assert.equal(fs.statSync(settings).mode & 0o777, 0o640, "T3's file mode is kept");
  const installed = fs.readFileSync(settings, "utf8");
  assert.deepEqual(installT3({ home, paths }).changed, []);
  assert.equal(fs.readFileSync(settings, "utf8"), installed);
  assert.deepEqual(t3Status({ home }).instances.map(({ id, wrapped }) => [id, wrapped]), [["plain", true], ["empty", true], ["named", true], ["custom", false], ["off", false]]);

  assert.deepEqual(uninstallT3({ home, paths }).restored, ["plain", "empty", "named"]);
  assert.deepEqual(readT3(home), T3_SETTINGS);
  assert.equal(fs.existsSync(wrapper), false);
  assert.equal(fs.existsSync(paths.t3State), false);
  assert.deepEqual(uninstallT3({ home, paths }).restored, []);
});

test("T3 install and uninstall repair a run that stopped halfway", () => {
  const paths = tempData();
  const home = t3Home();
  const { wrapper } = t3Paths(home);
  fs.mkdirSync(path.dirname(wrapper), { recursive: true });
  fs.writeFileSync(wrapper, "old");
  assert.deepEqual(installT3({ home, paths }).changed, ["plain", "empty", "named"], "a leftover wrapper is rewritten and the settings still change");
  assert.equal(fs.readFileSync(wrapper, "utf8"), t3WrapperScript(paths));

  fs.rmSync(paths.t3State);
  assert.deepEqual(uninstallT3({ home, paths }).restored, ["plain", "empty", "named"]);
  assert.deepEqual(readT3(home).providerInstances.named.config, { environment: [{ name: "A", value: "1" }] }, "without a record the instance falls back to T3's default");

  const missing = installT3({ home: tempDir("cache-notice-home-"), paths });
  assert.equal(missing.found, false);
  assert.match(missing.settingsPath, /\.t3\/userdata\/settings\.json$/);
});

function fakeClaude() {
  const bin = tempDir("cache-notice-bin-");
  const notice = JSON.stringify({ type: "system", subtype: "informational", level: "notice", content: "Stop says: 🔴 1.9%\nStop says: 📊 2 responses", uuid: "u" });
  fs.writeFileSync(path.join(bin, "claude"), `#!/bin/sh\nprintf 'args:%s\\n' "$*"\nprintf '%s\\n' '${notice}'\n`, { mode: 0o755 });
  return bin;
}

test("the wrapper runs claude unchanged when the plugin is gone, and through the relay while it is installed", () => {
  const paths = tempData();
  const home = t3Home();
  installT3({ home, paths });
  const env = { ...process.env, PATH: `${fakeClaude()}:${process.env.PATH}` };
  const run = () => spawnSync(t3Paths(home).wrapper, ["--print", "two words"], { env, encoding: "utf8" });

  const gone = run();
  assert.equal(gone.status, 0, gone.stderr);
  const [goneArgs, goneNotice] = gone.stdout.trim().split("\n");
  assert.equal(goneArgs, "args:--print two words");
  assert.equal(JSON.parse(goneNotice).content, "Stop says: 🔴 1.9%\nStop says: 📊 2 responses");

  writeCurrentRoot(paths, ROOT);
  writeLaunchers({ paths, node: process.execPath });
  const relayed = run();
  assert.equal(relayed.status, 0, relayed.stderr);
  const [args, ...notices] = relayed.stdout.trim().split("\n");
  assert.equal(args, "args:--print two words");
  assert.deepEqual(notices.map((line) => JSON.parse(line).content), ["🔴 1.9%", "📊 2 responses"]);
});
