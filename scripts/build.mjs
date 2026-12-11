import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import * as esbuild from "esbuild";
import { build as viteBuild } from "vite";

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export const NODE_ENTRIES = Object.freeze({
  hook: "src/hook.mjs",
  "session-start": "src/session-start.mjs",
  cli: "src/cli.mjs",
  server: "src/server/main.mjs",
  "t3-claude": "src/t3-claude.mjs",
});

const FONT_PACKAGES = Object.freeze(["@fontsource-variable/inter", "@fontsource-variable/jetbrains-mono"]);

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
  const webOut = path.join(outDir, "web");
  await viteBuild({
    root: path.join(ROOT, "web"),
    base: "./",
    configFile: false,
    logLevel: "warn",
    plugins: [react(), tailwindcss()],
    build: {
      outDir: webOut,
      emptyOutDir: true,
      target: "es2022",
      minify: false,
      sourcemap: false,
      assetsInlineLimit: 0,
      reportCompressedSize: false,
      rolldownOptions: { output: { entryFileNames: "assets/[name].js", chunkFileNames: "assets/[name].js", assetFileNames: "assets/[name][extname]" } },
    },
  });
  for (const font of FONT_PACKAGES) fs.copyFileSync(path.join(ROOT, "node_modules", font, "LICENSE"), path.join(webOut, "assets", `${path.basename(font)}-LICENSE.txt`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build(path.join(ROOT, process.argv[2] ?? "dist"));
