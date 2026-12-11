import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { build, ROOT } from "./build.mjs";

const listFiles = (dir, base = dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? listFiles(full, base) : [path.relative(base, full)];
      })
    : [];

const fresh = fs.mkdtempSync(path.join(os.tmpdir(), "cache-notice-dist-"));
try {
  await build(fresh);
  const committed = path.join(ROOT, "dist");
  const names = [...new Set([...listFiles(committed), ...listFiles(fresh)])].sort();
  const differing = names.filter((name) => {
    const a = path.join(committed, name);
    const b = path.join(fresh, name);
    return !fs.existsSync(a) || !fs.existsSync(b) || !fs.readFileSync(a).equals(fs.readFileSync(b));
  });
  if (differing.length) {
    console.error(`dist/ differs from a fresh build. Run npm run build and commit dist/.\n${differing.map((name) => `  ${name}`).join("\n")}`);
    process.exit(1);
  }
  console.log(`dist/ matches a fresh build (${names.length} files)`);
} finally {
  fs.rmSync(fresh, { recursive: true, force: true });
}
