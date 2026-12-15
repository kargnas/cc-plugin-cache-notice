import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { writeCurrentRoot, writeLaunchers } from "../src/launchers.mjs";
import { installT3, programWrapperPath, t3Paths, t3Status, t3WrapperFiles, uninstallT3, withWrapper } from "../src/t3.mjs";
import { ROOT, tempData, tempDir } from "./helpers.mjs";

const T3_SETTINGS = {
  providerInstances: {
    plain: { driver: "claudeAgent", config: {} },
    empty: { driver: "claudeAgent", config: { binaryPath: "" } },
    named: { driver: "claudeAgent", displayName: "Named", config: { binaryPath: "claude", environment: [{ name: "A", value: "1" }] } },
    custom: { driver: "claudeAgent", config: { binaryPath: "/usr/local/bin/other-claude" } },
    relative: { driver: "claudeAgent", config: { binaryPath: "bin/claude" } },
    off: { driver: "claudeAgent", enabled: false, config: {} },
    codex: { driver: "codex", config: {} },
  },
  theme: "dark",
};

const ids = ({ changed }) => changed.map(({ id }) => id);

function t3Home(settings = T3_SETTINGS) {
  const home = tempDir("cache-notice-home-");
  const { settings: file } = t3Paths(home);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(settings), { mode: 0o640 });
  return home;
}

const readT3 = (home) => JSON.parse(fs.readFileSync(t3Paths(home).settings, "utf8"));

test("enabled Claude instances get the shared wrapper for claude and their own wrapper for another program", () => {
  const home = tempDir("cache-notice-home-");
  const files = t3Paths(home);
  const { settings, changed, skipped } = withWrapper(T3_SETTINGS, files);
  assert.deepEqual(changed, [
    { id: "plain", previous: null, wrapper: files.wrapper },
    { id: "empty", previous: "", wrapper: files.wrapper },
    { id: "named", previous: "claude", wrapper: files.wrapper },
    { id: "custom", previous: "/usr/local/bin/other-claude", wrapper: programWrapperPath(files, "custom") },
  ]);
  assert.deepEqual(skipped, ["relative"], "a relative path would resolve against T3's working directory, not the wrapper's");
  assert.equal(settings.providerInstances.named.config.binaryPath, files.wrapper);
  assert.deepEqual(settings.providerInstances.named.config.environment, [{ name: "A", value: "1" }]);
  assert.deepEqual(settings.providerInstances.off, T3_SETTINGS.providerInstances.off);
  assert.equal(settings.theme, "dark");
  assert.deepEqual(withWrapper(settings, files).changed, []);
  assert.deepEqual(withWrapper(T3_SETTINGS, t3Paths(home, "win32"), "win32").skipped, ["custom", "relative"]);
});

test("T3 install converges when run twice, and uninstall restores each binary path exactly", () => {
  const paths = tempData();
  const home = t3Home();
  const first = installT3({ home, paths });
  assert.deepEqual(ids(first), ["plain", "empty", "named", "custom"]);
  const { wrapper, settings } = t3Paths(home);
  const programWrapper = programWrapperPath(t3Paths(home), "custom");
  assert.equal(fs.readFileSync(wrapper, "utf8"), t3WrapperFiles(paths, t3Paths(home))[wrapper]);
  for (const file of [wrapper, programWrapper]) assert.equal(fs.statSync(file).mode & 0o777, 0o755);
  assert.equal(fs.statSync(settings).mode & 0o777, 0o640, "T3's file mode is kept");
  const installed = fs.readFileSync(settings, "utf8");
  assert.deepEqual(installT3({ home, paths }).changed, []);
  assert.equal(fs.readFileSync(settings, "utf8"), installed);
  assert.deepEqual(t3Status({ home }).instances.map(({ id, wrapped }) => [id, wrapped]), [["plain", true], ["empty", true], ["named", true], ["custom", true], ["relative", false], ["off", false]]);

  assert.deepEqual(uninstallT3({ home, paths }).restored, ["plain", "empty", "named", "custom"]);
  assert.deepEqual(readT3(home), T3_SETTINGS);
  assert.equal(fs.existsSync(wrapper), false);
  assert.equal(fs.existsSync(programWrapper), false);
  assert.equal(fs.existsSync(paths.t3State), false);
  assert.deepEqual(uninstallT3({ home, paths }).restored, []);
});

test("T3 install and uninstall repair a run that stopped halfway", () => {
  const paths = tempData();
  const home = t3Home();
  const { wrapper } = t3Paths(home);
  fs.mkdirSync(path.dirname(wrapper), { recursive: true });
  fs.writeFileSync(wrapper, "old");
  fs.writeFileSync(programWrapperPath(t3Paths(home), "left-over"), "old");
  assert.deepEqual(ids(installT3({ home, paths })), ["plain", "empty", "named", "custom"], "a leftover wrapper is rewritten and the settings still change");
  assert.equal(fs.readFileSync(wrapper, "utf8"), t3WrapperFiles(paths, t3Paths(home))[wrapper]);

  fs.rmSync(paths.t3State);
  assert.deepEqual(uninstallT3({ home, paths }).restored, ["plain", "empty", "named", "custom"]);
  assert.deepEqual(readT3(home).providerInstances.named.config, { environment: [{ name: "A", value: "1" }] }, "without a record the instance falls back to T3's default");
  assert.equal(readT3(home).providerInstances.custom.config.binaryPath, "/usr/local/bin/other-claude", "without a record the program is read back from its wrapper");
  assert.deepEqual(fs.readdirSync(t3Paths(home).bin), [], "leftover wrappers of other instances are removed too");

  const missing = installT3({ home: tempDir("cache-notice-home-"), paths });
  assert.equal(missing.found, false);
  assert.match(missing.settingsPath, /\.t3\/userdata\/settings\.json$/);
});

test("T3 install and uninstall write through a symlinked settings file and keep the link", () => {
  const paths = tempData();
  const home = tempDir("cache-notice-home-");
  const real = path.join(tempDir("cache-notice-dotfiles-"), "t3-settings.json");
  fs.writeFileSync(real, JSON.stringify(T3_SETTINGS), { mode: 0o640 });
  const { settings: link, wrapper } = t3Paths(home);
  fs.mkdirSync(path.dirname(link), { recursive: true });
  fs.symlinkSync(real, link);
  assert.deepEqual(ids(installT3({ home, paths })), ["plain", "empty", "named", "custom"]);
  assert.ok(fs.lstatSync(link).isSymbolicLink());
  assert.equal(JSON.parse(fs.readFileSync(real, "utf8")).providerInstances.plain.config.binaryPath, wrapper);
  assert.equal(fs.statSync(real).mode & 0o777, 0o640);
  assert.deepEqual(uninstallT3({ home, paths }).restored, ["plain", "empty", "named", "custom"]);
  assert.ok(fs.lstatSync(link).isSymbolicLink());
  assert.deepEqual(JSON.parse(fs.readFileSync(real, "utf8")), T3_SETTINGS);
});

test("a change T3 writes while the wrapper is being installed is kept, and the install is applied on top of it", () => {
  const paths = tempData();
  const home = t3Home();
  const { settings: file, wrapper } = t3Paths(home);
  const real = fs.realpathSync(file);
  const t3Edit = { ...T3_SETTINGS, theme: "light", providerInstances: { ...T3_SETTINGS.providerInstances, added: { driver: "claudeAgent", config: {} } } };
  const read = fs.readFileSync;
  let t3Wrote = false;
  fs.readFileSync = function readThenLetT3Write(target, ...rest) {
    const text = read.call(this, target, ...rest);
    if (!t3Wrote && (target === file || target === real)) {
      t3Wrote = true;
      fs.writeFileSync(file, JSON.stringify(t3Edit));
    }
    return text;
  };
  let installed;
  try {
    installed = installT3({ home, paths });
  } finally {
    fs.readFileSync = read;
  }
  assert.ok(t3Wrote);
  assert.deepEqual(ids(installed), ["plain", "empty", "named", "custom", "added"]);
  const saved = readT3(home);
  assert.equal(saved.theme, "light");
  assert.equal(saved.providerInstances.added.config.binaryPath, wrapper);
  uninstallT3({ home, paths });
  assert.deepEqual(readT3(home), t3Edit);
});

function fakeClaude(name = "claude", bin = tempDir("cache-notice-bin-")) {
  const notice = JSON.stringify({ type: "system", subtype: "informational", level: "notice", content: "Stop says: 🔴 1.9%\nStop says: 📊 2 responses", uuid: "u" });
  fs.writeFileSync(path.join(bin, name), `#!/bin/sh\nprintf 'args:%s\\n' "$*"\nprintf '%s\\n' '${notice}'\n`, { mode: 0o755 });
  return bin;
}

test("Windows reinstall repairs the module scope without making the wrapper an npm update target", () => {
  const paths = tempData();
  const home = t3Home();
  const options = { home, paths, platform: "win32" };
  const { wrapper, settings } = t3Paths(home, "win32");
  const pkg = path.join(path.dirname(wrapper), "node_modules", "@anthropic-ai", "claude-code");
  const manifest = path.join(pkg, "package.json");
  const scope = path.join(path.dirname(pkg), "package.json");
  installT3(options);
  assert.equal(fs.existsSync(manifest), false);
  const saved = fs.readFileSync(paths.t3State, "utf8");
  fs.rmSync(scope);
  fs.writeFileSync(manifest, `{ "type": "module" }\n`);
  fs.rmSync(path.join(pkg, "cli.js"));
  assert.deepEqual(installT3(options).changed, []);
  assert.equal(fs.existsSync(manifest), false);
  assert.equal(fs.readFileSync(paths.t3State, "utf8"), saved);
  const files = [settings, paths.t3State, wrapper, path.join(pkg, "cli.js"), scope];
  for (const file of files) fs.utimesSync(file, 1, 1);
  assert.deepEqual(installT3(options).changed, []);
  for (const file of files) assert.equal(fs.statSync(file).mtimeMs, 1000, file);
  uninstallT3(options);
  assert.deepEqual(readT3(home), T3_SETTINGS);
});

test("Windows reinstall preserves an npm install that would take precedence over the notice relay", () => {
  const home = t3Home();
  const options = { home, paths: tempData(), platform: "win32" };
  const { installed } = t3Paths(home, "win32");
  const pkg = path.join("node_modules", "@anthropic-ai", "claude-code");
  const native = path.join(pkg, "bin", "claude.exe");
  installT3(options);
  fs.mkdirSync(path.dirname(path.join(installed, native)), { recursive: true });
  fs.writeFileSync(path.join(installed, native), "native fixture");
  fs.writeFileSync(path.join(installed, pkg, "package.json"), JSON.stringify({ name: "@anthropic-ai/claude-code" }));
  for (let i = 0; i < 2; i += 1) {
    assert.deepEqual(installT3(options).changed, []);
    assert.equal(fs.existsSync(path.join(installed, native)), false);
    assert.equal(fs.existsSync(path.join(installed, pkg, "package.json")), false);
    assert.ok(fs.existsSync(path.join(installed, pkg, "cli.js")));
  }
  uninstallT3(options);
  assert.deepEqual(readT3(home), T3_SETTINGS);
  const bin = path.dirname(installed);
  const preserved = fs.readdirSync(bin);
  assert.equal(preserved.length, 1);
  assert.equal(fs.readFileSync(path.join(bin, preserved[0], native), "utf8"), "native fixture");
});

test("on Windows the wrapper is a .cmd with a Claude Code cli.js next to it that node runs, installed and removed the same way", () => {
  const paths = tempData();
  const home = t3Home();
  const files = t3Paths(home, "win32");
  const entry = path.join(path.dirname(files.wrapper), "node_modules", "@anthropic-ai", "claude-code", "cli.js");
  assert.equal(path.extname(files.wrapper), ".cmd");
  assert.deepEqual(ids(installT3({ home, paths, platform: "win32" })), ["plain", "empty", "named"]);
  assert.match(fs.readFileSync(files.wrapper, "utf8"), /^@node "%~dp0node_modules\\@anthropic-ai\\claude-code\\cli\.js" %\*\r\n$/);
  assert.equal(readT3(home).providerInstances.plain.config.binaryPath, files.wrapper);
  assert.deepEqual(installT3({ home, paths, platform: "win32" }).changed, []);
  assert.deepEqual(t3Status({ home, platform: "win32" }).instances.filter(({ wrapped }) => wrapped).map(({ id }) => id), ["plain", "empty", "named"]);

  const env = { ...process.env, PATH: `${fakeClaude()}:${process.env.PATH}` };
  const run = () => spawnSync(process.execPath, [entry, "--print", "two words"], { env, encoding: "utf8" });
  const gone = run();
  assert.equal(gone.status, 0, gone.stderr);
  assert.equal(JSON.parse(gone.stdout.trim().split("\n")[1]).content, "Stop says: 🔴 1.9%\nStop says: 📊 2 responses");
  writeCurrentRoot(paths, ROOT);
  const relayed = run();
  assert.equal(relayed.status, 0, relayed.stderr);
  const [args, ...notices] = relayed.stdout.trim().split("\n");
  assert.equal(args, "args:--print two words");
  assert.deepEqual(notices.map((line) => JSON.parse(line).content), ["🔴 1.9%", "📊 2 responses"]);
  assert.equal(fs.existsSync(paths.bin), false);

  assert.deepEqual(uninstallT3({ home, paths, platform: "win32" }).restored, ["plain", "empty", "named"]);
  assert.deepEqual(readT3(home), T3_SETTINGS);
  assert.equal(fs.existsSync(files.installed), false);
});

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

test("an instance that runs another program keeps running it through its own wrapper, with or without the plugin", () => {
  const paths = tempData();
  const program = path.join(fakeClaude("gate'way claude", tempDir("cache-notice-it's bin-")), "gate'way claude");
  const home = t3Home({ providerInstances: { gateway: { driver: "claudeAgent", config: { binaryPath: program } } } });
  const files = t3Paths(home);
  const wrapper = programWrapperPath(files, "gateway");
  assert.deepEqual(installT3({ home, paths }).changed, [{ id: "gateway", wrapper, program }]);
  const env = { ...process.env, PATH: "/usr/bin:/bin" };
  const run = () => spawnSync(wrapper, ["--print", "two words"], { env, encoding: "utf8" });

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

  const copied = { providerInstances: { ...readT3(home).providerInstances, copy: { driver: "claudeAgent", config: { binaryPath: wrapper } } } };
  fs.writeFileSync(files.settings, JSON.stringify(copied));
  fs.rmSync(paths.t3State);
  const written = fs.readFileSync(wrapper, "utf8");
  assert.deepEqual(installT3({ home, paths }).changed, [], "an instance that already runs a wrapper is not wrapped again");
  assert.equal(fs.readFileSync(wrapper, "utf8"), written, "without a record the wrapper is left as it is");
  assert.deepEqual(uninstallT3({ home, paths }).restored, ["gateway", "copy"]);
  assert.deepEqual(Object.values(readT3(home).providerInstances).map(({ config }) => config.binaryPath), [program, program]);
});
