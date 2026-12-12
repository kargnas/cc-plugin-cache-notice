import fs from "node:fs";
import path from "node:path";
import { readJsonFile, stageFile, writeFileAtomic, writeFileIfChanged } from "./files.mjs";
import { shQuote } from "./launchers.mjs";

export const T3_WRAPPER_NAME = "cache-notice-t3";
const DEFAULT_BINARIES = [undefined, "", "claude"];
const T3_WRITE_ATTEMPTS = 5;
const CLAUDE_CODE_ENTRY = ["node_modules", "@anthropic-ai", "claude-code", "cli.js"];

// On Windows T3 Code runs a .cmd binary path through cmd for its health check, and for sessions it hands the Claude Agent SDK
// the node_modules/@anthropic-ai/claude-code/cli.js next to the .cmd, which the SDK runs with node. Any other file type fails one of the two.
export function t3Paths(home, platform) {
  const settings = path.join(home, ".t3", "userdata", "settings.json");
  const installed = path.join(home, ".local", "bin", T3_WRAPPER_NAME);
  return { settings, installed, wrapper: platform === "win32" ? path.join(installed, `${T3_WRAPPER_NAME}.cmd`) : installed };
}

const posixWrapper = (paths) => `#!/bin/sh
if [ -f ${shQuote(paths.currentRoot)} ] && [ -x ${shQuote(paths.t3Launcher)} ]; then
  exec ${shQuote(paths.t3Launcher)} "$@"
fi
exec claude "$@"
`;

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
  const entry = path.join(files.installed, ...CLAUDE_CODE_ENTRY);
  return {
    [files.wrapper]: `@node "%~dp0${CLAUDE_CODE_ENTRY.join("\\")}" %*\r\n`,
    [path.join(path.dirname(entry), "package.json")]: `{ "type": "module" }\n`,
    [entry]: nodeWrapper(paths),
  };
}

const claudeInstances = (t3Settings) => Object.entries(t3Settings.providerInstances ?? {}).filter(([, instance]) => instance.driver === "claudeAgent");

export function withWrapper(t3Settings, wrapperPath) {
  const changed = [];
  const skipped = [];
  const instances = Object.fromEntries(Object.entries(t3Settings.providerInstances ?? {}).map(([id, instance]) => {
    if (instance.driver !== "claudeAgent" || instance.enabled === false) return [id, instance];
    const binaryPath = instance.config?.binaryPath;
    if (binaryPath === wrapperPath) return [id, instance];
    if (!DEFAULT_BINARIES.includes(binaryPath)) {
      skipped.push(id);
      return [id, instance];
    }
    changed.push({ id, previous: binaryPath ?? null });
    return [id, { ...instance, config: { ...instance.config, binaryPath: wrapperPath } }];
  }));
  return { settings: { ...t3Settings, providerInstances: instances }, changed, skipped };
}

export function withoutWrapper(t3Settings, wrapperPath, previous) {
  const restored = [];
  const instances = Object.fromEntries(Object.entries(t3Settings.providerInstances ?? {}).map(([id, instance]) => {
    if (instance.config?.binaryPath !== wrapperPath) return [id, instance];
    restored.push(id);
    const { binaryPath, ...config } = instance.config;
    const before = previous[id];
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
  for (const [file, content] of Object.entries(t3WrapperFiles(paths, files, platform))) writeFileIfChanged(file, content, 0o755);
  const { changed, skipped } = updateT3Settings(files.settings, (t3Settings) => {
    const result = withWrapper(t3Settings, files.wrapper);
    if (result.changed.length) recordPrevious(paths, result.changed);
    return { ...result, write: result.changed.length > 0 };
  });
  return { found: true, settingsPath: files.settings, wrapper: files.wrapper, changed: changed.map(({ id }) => id), skipped };
}

export function uninstallT3({ home, paths, platform }) {
  const files = t3Paths(home, platform);
  const found = fs.existsSync(files.settings);
  const { restored } = found
    ? updateT3Settings(files.settings, (t3Settings) => {
        const result = withoutWrapper(t3Settings, files.wrapper, readJsonFile(paths.t3State)?.previous ?? {});
        return { ...result, write: result.restored.length > 0 };
      })
    : { restored: [] };
  fs.rmSync(files.installed, { recursive: true, force: true });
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
          wrapped: instance.config?.binaryPath === files.wrapper,
        }))
      : null,
  };
}
