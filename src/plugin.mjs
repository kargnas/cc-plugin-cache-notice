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

const identifier = (part) => (/^\d+$/.test(part) ? Number(part) : part);

function parseVersion(version) {
  const [core, ...preRelease] = String(version ?? "").split("+")[0].split("-");
  return { core: core.split(".").map(Number), preRelease: preRelease.length ? preRelease.join("-").split(".").map(identifier) : [] };
}

function compareIdentifiers(x, y) {
  if (typeof x === "number" && typeof y === "number") return x - y;
  if (typeof x === "number") return -1;
  if (typeof y === "number") return 1;
  return x < y ? -1 : x > y ? 1 : 0;
}

export function compareVersions(a, b) {
  const left = parseVersion(a);
  const right = parseVersion(b);
  for (let index = 0; index < Math.max(left.core.length, right.core.length); index += 1) {
    const difference = (left.core[index] || 0) - (right.core[index] || 0);
    if (difference) return difference;
  }
  if (!left.preRelease.length || !right.preRelease.length) return right.preRelease.length - left.preRelease.length;
  for (let index = 0; index < Math.max(left.preRelease.length, right.preRelease.length); index += 1) {
    if (left.preRelease[index] === undefined) return -1;
    if (right.preRelease[index] === undefined) return 1;
    const difference = compareIdentifiers(left.preRelease[index], right.preRelease[index]);
    if (difference) return difference;
  }
  return 0;
}
