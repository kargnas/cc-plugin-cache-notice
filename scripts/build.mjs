import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export const NODE_ENTRIES = Object.freeze({
  hook: "src/hook.mjs",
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
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build(path.join(ROOT, process.argv[2] ?? "dist"));
