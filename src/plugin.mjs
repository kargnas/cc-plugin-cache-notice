import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const moduleDir = (url) => path.dirname(fileURLToPath(url));

const manifestPath = (root) => path.join(root, ".claude-plugin", "plugin.json");

export function findPluginRoot(startDir) {
  for (let dir = startDir; ; dir = path.dirname(dir)) {
    if (fs.existsSync(manifestPath(dir))) return dir;
    if (path.dirname(dir) === dir) throw new Error(`no .claude-plugin/plugin.json above ${startDir}`);
  }
}

export function pluginVersion(root) {
  const file = manifestPath(root);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).version ?? null : null;
}

const versionParts = (version) => String(version ?? "").split(/[.-]/).map((part) => (/^\d+$/.test(part) ? Number(part) : part));

export function compareVersions(a, b) {
  const left = versionParts(a);
  const right = versionParts(b);
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const x = left[index] ?? 0;
    const y = right[index] ?? 0;
    if (x === y) continue;
    if (typeof x === "number" && typeof y === "number") return x - y;
    return String(x) < String(y) ? -1 : 1;
  }
  return 0;
}
