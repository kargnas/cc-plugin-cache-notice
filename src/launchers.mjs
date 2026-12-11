import fs from "node:fs";
import { writeFileAtomic, writeFileIfChanged } from "./files.mjs";
import { compareVersions, pluginVersion } from "./plugin.mjs";

export const SHELL_LAUNCHER_PLATFORMS = Object.freeze(["darwin", "linux"]);

export const shQuote = (value) => `'${String(value).replaceAll("'", `'\\''`)}'`;

export function serverLauncher({ paths, node }) {
  return `#!/bin/sh
root=$(cat ${shQuote(paths.currentRoot)} 2>/dev/null)
if [ -z "$root" ] || [ ! -f "$root/dist/server.mjs" ]; then
  echo "cache-notice: no usable plugin root in" ${shQuote(paths.currentRoot)} >&2
  exit 78
fi
exec ${shQuote(node)} "$root/dist/server.mjs" --data ${shQuote(paths.data)} "$@"
`;
}

export function t3Launcher({ paths, node }) {
  return `#!/bin/sh
root=$(cat ${shQuote(paths.currentRoot)} 2>/dev/null)
if [ -n "$root" ] && [ -f "$root/dist/t3-claude.mjs" ] && [ -x ${shQuote(node)} ]; then
  exec ${shQuote(node)} "$root/dist/t3-claude.mjs" claude "$@"
fi
exec claude "$@"
`;
}

export function writeLaunchers({ paths, node }) {
  return [
    writeFileIfChanged(paths.serverLauncher, serverLauncher({ paths, node }), 0o755) && paths.serverLauncher,
    writeFileIfChanged(paths.t3Launcher, t3Launcher({ paths, node }), 0o755) && paths.t3Launcher,
  ].filter(Boolean);
}

export const readCurrentRoot = (paths) => (fs.existsSync(paths.currentRoot) ? fs.readFileSync(paths.currentRoot, "utf8").trim() || null : null);

export function writeCurrentRoot(paths, root) {
  const recorded = readCurrentRoot(paths);
  if (recorded === root) return { root, changed: false };
  const recordedVersion = recorded ? pluginVersion(recorded) : null;
  if (recordedVersion !== null && compareVersions(recordedVersion, pluginVersion(root)) > 0) return { root: recorded, changed: false };
  writeFileAtomic(paths.currentRoot, `${root}\n`, 0o644);
  return { root, changed: true };
}
