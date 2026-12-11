import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const ensureParent = (file) => fs.mkdirSync(path.dirname(file), { recursive: true });

export function writeFileAtomic(file, content, mode = 0o600) {
  ensureParent(file);
  const temporary = `${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(temporary, content, { mode });
  fs.chmodSync(temporary, mode);
  fs.renameSync(temporary, file);
}

export function writeFileIfChanged(file, content, mode) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  const modeMatches = current !== null && (fs.statSync(file).mode & 0o777) === mode;
  if (current === content && modeMatches) return false;
  writeFileAtomic(file, content, mode);
  return true;
}

export const readJsonFile = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);
