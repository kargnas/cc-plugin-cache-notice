import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { ROOT } from "./helpers.mjs";

const WEB = path.join(ROOT, "web/src");
const sources = fs
  .readdirSync(WEB, { recursive: true })
  .filter((file) => /\.(tsx?|css)$/.test(file))
  .map((file) => [file, fs.readFileSync(path.join(WEB, file), "utf8")]);

test("R3: every choice of one value is a PopUpButton, never a native <select>", () => {
  for (const [file, text] of sources) assert.doesNotMatch(text, /<select[\s>]/, file);
});

test("R1: controls keep the arrow cursor, and only links show the pointing hand", () => {
  for (const [file, text] of sources) assert.doesNotMatch(text, /cursor-pointer|cursor:\s*pointer/, file);
});
