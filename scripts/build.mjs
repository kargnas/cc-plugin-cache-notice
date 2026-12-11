import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export const NODE_ENTRIES = Object.freeze({
  hook: "src/hook.mjs",
  "session-start": "src/session-start.mjs",
  cli: "src/cli.mjs",
  server: "src/server/main.mjs",
  "t3-claude": "src/t3-claude.mjs",
});

const shared = { absWorkingDir: ROOT, bundle: true, minify: false, charset: "utf8", legalComments: "inline", logLevel: "warning" };

export async function build(outDir) {
  fs.rmSync(outDir, { recursive: true, force: true });
  await esbuild.build({
    ...shared,
    entryPoints: NODE_ENTRIES,
    outdir: outDir,
    outExtension: { ".js": ".mjs" },
    platform: "node",
    format: "esm",
    target: "node20",
    // Bundled CommonJS dependencies call require() for Node built-ins, which an ES module does not define.
    banner: { js: 'import { createRequire as __createRequire } from "node:module";\nconst require = __createRequire(import.meta.url);' },
  });
  await esbuild.build({
    ...shared,
    entryPoints: ["web/i18next-global.mjs"],
    outfile: path.join(outDir, "web", "vendor", "i18next.js"),
    platform: "browser",
    format: "iife",
    target: "es2020",
  });
  fs.copyFileSync(path.join(ROOT, "web", "index.html"), path.join(outDir, "web", "index.html"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build(path.join(ROOT, process.argv[2] ?? "dist"));
