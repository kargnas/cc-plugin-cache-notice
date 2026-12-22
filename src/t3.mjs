import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { readJsonFile, stageFile, writeFileAtomic, writeFileIfChanged } from "./files.mjs";
import { shQuote } from "./launchers.mjs";

export const T3_WRAPPER_NAME = "cache-notice-t3";
const PROGRAM_WRAPPER_PREFIX = `${T3_WRAPPER_NAME}-`;
const DEFAULT_BINARIES = [undefined, "", "claude"];
const T3_WRITE_ATTEMPTS = 5;
const PROGRAM_LINE = /^program='((?:[^']|'\\'')*)'$/m;
const CLAUDE_CODE_PACKAGE = ["node_modules", "@anthropic-ai", "claude-code"];
const MODULE_MARKER = `{ "type": "module" }\n`;

// T3's account probe and session adapter parse npm's cmd-shim syntax to launch the script with Node.
const windowsLauncher = () => [
  "@setlocal DisableDelayedExpansion",
  '@set "dp0=%~dp0"',
  '@set "_prog=node"',
  `@endlocal & "%_prog%" "%dp0%\\${path.win32.join(...CLAUDE_CODE_PACKAGE, "cli.js")}" %*`,
  "",
].join("\r\n");

export function t3Paths(home, platform) {
  const settings = path.join(home, ".t3", "userdata", "settings.json");
  const bin = path.join(home, ".local", "bin");
  const installed = path.join(bin, T3_WRAPPER_NAME);
  return { settings, bin, installed, wrapper: platform === "win32" ? path.join(installed, `${T3_WRAPPER_NAME}.cmd`) : installed };
}

export const programWrapperPath = (files, id) => path.join(files.bin, `${PROGRAM_WRAPPER_PREFIX}${encodeURIComponent(id)}`);

const isProgramWrapper = (files, binaryPath) =>
  typeof binaryPath === "string" && path.dirname(binaryPath) === files.bin && path.basename(binaryPath).startsWith(PROGRAM_WRAPPER_PREFIX);

const isWrapper = (files, binaryPath) => binaryPath === files.wrapper || isProgramWrapper(files, binaryPath);

const programWrappers = (files) =>
  fs.existsSync(files.bin) ? fs.readdirSync(files.bin).filter((name) => name.startsWith(PROGRAM_WRAPPER_PREFIX)).map((name) => path.join(files.bin, name)) : [];

const posixWrapper = (paths) => `#!/bin/sh
if [ -f ${shQuote(paths.currentRoot)} ] && [ -x ${shQuote(paths.t3Launcher)} ]; then
  exec ${shQuote(paths.t3Launcher)} "$@"
fi
exec claude "$@"
`;

const programWrapper = (paths, program) => `#!/bin/sh
program=${shQuote(program)}
if [ -f ${shQuote(paths.currentRoot)} ] && [ -x ${shQuote(paths.t3Relay)} ]; then
  exec ${shQuote(paths.t3Relay)} "$program" "$@"
fi
exec "$program" "$@"
`;

function wrappedProgram(file) {
  const match = fs.existsSync(file) ? PROGRAM_LINE.exec(fs.readFileSync(file, "utf8")) : null;
  return match ? match[1].replaceAll(`'\\''`, "'") : null;
}

function wrapperFor(files, id, binaryPath, platform) {
  if (DEFAULT_BINARIES.includes(binaryPath)) return files.wrapper;
  const runsFromPath = path.isAbsolute(binaryPath) || !binaryPath.includes("/");
  return platform !== "win32" && runsFromPath ? programWrapperPath(files, id) : null;
}

const nodeWrapper = (paths) => `import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const currentRoot = ${JSON.stringify(paths.currentRoot)};
const root = fs.existsSync(currentRoot) ? fs.readFileSync(currentRoot, "utf8").trim() : "";
const relay = root && path.join(root, "dist", "t3-claude.mjs");
if (relay && fs.existsSync(relay)) {
  process.argv.splice(2, 0, "claude");
  await import(pathToFileURL(relay).href);
} else {
  const child = spawn("claude", process.argv.slice(2), { stdio: "inherit" });
  child.on("error", (error) => {
    process.stderr.write(\`cache-notice t3 wrapper: \${error.message}\\n\`);
    process.exit(127);
  });
  child.on("exit", (code) => process.exit(code ?? 1));
}
`;

export function t3WrapperFiles(paths, files, platform) {
  if (platform !== "win32") return { [files.wrapper]: posixWrapper(paths) };
  const pkg = path.join(files.installed, ...CLAUDE_CODE_PACKAGE);
  // T3 treats a manifest beside cli.js as an npm install it can update.
  return {
    [path.join(path.dirname(pkg), "package.json")]: MODULE_MARKER,
    [path.join(pkg, "cli.js")]: nodeWrapper(paths),
    [files.wrapper]: windowsLauncher(),
  };
}

export function migrateWindowsT3Launcher(home) {
  const { wrapper } = t3Paths(home, "win32");
  const previous = '@node "%~dp0node_modules\\@anthropic-ai\\claude-code\\cli.js" %*\r\n';
  const stat = fs.lstatSync(wrapper, { throwIfNoEntry: false });
  if (!stat?.isFile() || stat.size !== previous.length) return;
  if (fs.readFileSync(wrapper, "utf8") === previous) writeFileAtomic(wrapper, windowsLauncher(), 0o666);
}

function prepareWindowsWrapper(installed) {
  const pkg = path.join(installed, ...CLAUDE_CODE_PACKAGE);
  const manifest = path.join(pkg, "package.json");
  const content = fs.existsSync(manifest) ? fs.readFileSync(manifest, "utf8") : null;
  if (fs.existsSync(path.join(pkg, "bin", "claude.exe")) || (content !== null && content !== MODULE_MARKER)) {
    fs.renameSync(installed, `${installed}-npm-${randomUUID()}`);
  } else if (content === MODULE_MARKER) {
    fs.renameSync(manifest, path.join(path.dirname(pkg), "package.json"));
  }
}

const claudeInstances = (t3Settings) => Object.entries(t3Settings.providerInstances ?? {}).filter(([, instance]) => instance.driver === "claudeAgent");

export function withWrapper(t3Settings, files, platform) {
  const changed = [];
  const skipped = [];
  const instances = Object.fromEntries(Object.entries(t3Settings.providerInstances ?? {}).map(([id, instance]) => {
    if (instance.driver !== "claudeAgent" || instance.enabled === false) return [id, instance];
    const binaryPath = instance.config?.binaryPath;
    if (isWrapper(files, binaryPath)) return [id, instance];
    const wrapper = wrapperFor(files, id, binaryPath, platform);
    if (wrapper === null) {
      skipped.push(id);
      return [id, instance];
    }
    changed.push({ id, previous: binaryPath ?? null, wrapper });
    return [id, { ...instance, config: { ...instance.config, binaryPath: wrapper } }];
  }));
  return { settings: { ...t3Settings, providerInstances: instances }, changed, skipped };
}

export function withoutWrapper(t3Settings, files, previous) {
  const restored = [];
  const instances = Object.fromEntries(Object.entries(t3Settings.providerInstances ?? {}).map(([id, instance]) => {
    if (!isWrapper(files, instance.config?.binaryPath)) return [id, instance];
    restored.push(id);
    const { binaryPath, ...config } = instance.config;
    const before = Object.hasOwn(previous, id) ? previous[id] : wrappedProgram(binaryPath);
    return [id, { ...instance, config: before === null || before === undefined ? config : { ...config, binaryPath: before } }];
  }));
  return { settings: { ...t3Settings, providerInstances: instances }, restored };
}

function updateT3Settings(file, change) {
  const target = fs.realpathSync(file);
  const mode = fs.statSync(target).mode & 0o777;
  for (let attempt = 0; attempt < T3_WRITE_ATTEMPTS; attempt += 1) {
    const before = fs.readFileSync(target, "utf8");
    const result = change(JSON.parse(before));
    if (!result.write) return result;
    const temporary = stageFile(target, `${JSON.stringify(result.settings, null, 2)}\n`, mode);
    if (fs.readFileSync(target, "utf8") === before) {
      fs.renameSync(temporary, target);
      return result;
    }
    fs.rmSync(temporary, { force: true });
  }
  throw new Error(`${file} kept changing while cache-notice tried to update it`);
}

function recordPrevious(paths, changed) {
  const state = readJsonFile(paths.t3State) ?? { previous: {} };
  for (const { id, previous } of changed) state.previous[id] = previous;
  writeFileAtomic(paths.t3State, `${JSON.stringify(state, null, 2)}\n`);
}

export function installT3({ home, paths, platform }) {
  const files = t3Paths(home, platform);
  if (!fs.existsSync(files.settings)) return { found: false, settingsPath: files.settings };
  if (platform === "win32") prepareWindowsWrapper(files.installed);
  const mode = platform === "win32" ? 0o666 : 0o755;
  for (const [file, content] of Object.entries(t3WrapperFiles(paths, files, platform))) writeFileIfChanged(file, content, mode);
  const { changed, skipped } = updateT3Settings(files.settings, (t3Settings) => {
    const result = withWrapper(t3Settings, files, platform);
    for (const { previous, wrapper } of result.changed) if (wrapper !== files.wrapper) writeFileIfChanged(wrapper, programWrapper(paths, previous), 0o755);
    if (result.changed.length) recordPrevious(paths, result.changed);
    return { ...result, write: result.changed.length > 0 };
  });
  return {
    found: true,
    settingsPath: files.settings,
    wrapper: files.wrapper,
    changed: changed.map(({ id, previous, wrapper }) => ({ id, wrapper, program: wrapper === files.wrapper ? null : previous })),
    skipped,
  };
}

export function uninstallT3({ home, paths, platform }) {
  const files = t3Paths(home, platform);
  const found = fs.existsSync(files.settings);
  const { restored } = found
    ? updateT3Settings(files.settings, (t3Settings) => {
        const result = withoutWrapper(t3Settings, files, readJsonFile(paths.t3State)?.previous ?? {});
        return { ...result, write: result.restored.length > 0 };
      })
    : { restored: [] };
  fs.rmSync(files.installed, { recursive: true, force: true });
  if (platform !== "win32") {
    for (const wrapper of programWrappers(files)) fs.rmSync(wrapper, { force: true });
  }
  fs.rmSync(paths.t3State, { force: true });
  return { found, settingsPath: files.settings, restored };
}

export function t3Status({ home, platform }) {
  const files = t3Paths(home, platform);
  const t3Settings = readJsonFile(files.settings);
  return {
    settingsPath: files.settings,
    wrapper: files.wrapper,
    wrapperInstalled: fs.existsSync(files.wrapper),
    instances: t3Settings
      ? claudeInstances(t3Settings).map(([id, instance]) => ({
          id,
          name: instance.displayName ?? id,
          enabled: instance.enabled !== false,
          binaryPath: instance.config?.binaryPath || "claude",
          wrapped: isWrapper(files, instance.config?.binaryPath),
        }))
      : null,
  };
}
