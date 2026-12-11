import fs from "node:fs";
import path from "node:path";
import { readJsonFile, stageFile, writeFileAtomic, writeFileIfChanged } from "./files.mjs";
import { shQuote } from "./launchers.mjs";

export const T3_WRAPPER_NAME = "cache-notice-t3";
const DEFAULT_BINARIES = [undefined, "", "claude"];
const T3_WRITE_ATTEMPTS = 5;

export const t3Paths = (home) => ({
  settings: path.join(home, ".t3", "userdata", "settings.json"),
  wrapper: path.join(home, ".local", "bin", T3_WRAPPER_NAME),
});

export function t3WrapperScript(paths) {
  return `#!/bin/sh
if [ -f ${shQuote(paths.currentRoot)} ] && [ -x ${shQuote(paths.t3Launcher)} ]; then
  exec ${shQuote(paths.t3Launcher)} "$@"
fi
exec claude "$@"
`;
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

export function installT3({ home, paths }) {
  const files = t3Paths(home);
  if (!fs.existsSync(files.settings)) return { found: false, settingsPath: files.settings };
  writeFileIfChanged(files.wrapper, t3WrapperScript(paths), 0o755);
  const { changed, skipped } = updateT3Settings(files.settings, (t3Settings) => {
    const result = withWrapper(t3Settings, files.wrapper);
    if (result.changed.length) recordPrevious(paths, result.changed);
    return { ...result, write: result.changed.length > 0 };
  });
  return { found: true, settingsPath: files.settings, wrapper: files.wrapper, changed: changed.map(({ id }) => id), skipped };
}

export function uninstallT3({ home, paths }) {
  const files = t3Paths(home);
  const found = fs.existsSync(files.settings);
  const { restored } = found
    ? updateT3Settings(files.settings, (t3Settings) => {
        const result = withoutWrapper(t3Settings, files.wrapper, readJsonFile(paths.t3State)?.previous ?? {});
        return { ...result, write: result.restored.length > 0 };
      })
    : { restored: [] };
  fs.rmSync(files.wrapper, { force: true });
  fs.rmSync(paths.t3State, { force: true });
  return { found, settingsPath: files.settings, restored };
}

export function t3Status({ home }) {
  const files = t3Paths(home);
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
