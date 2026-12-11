import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const ensureParent = (file) => fs.mkdirSync(path.dirname(file), { recursive: true });

export function stageFile(file, content, mode) {
  const temporary = `${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  const fd = fs.openSync(temporary, "w", mode);
  try {
    fs.writeFileSync(fd, content);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.chmodSync(temporary, mode);
  return temporary;
}

export function writeFileAtomic(file, content, mode = 0o600) {
  ensureParent(file);
  fs.renameSync(stageFile(file, content, mode), file);
}

export function writeFileIfChanged(file, content, mode) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  const modeMatches = current !== null && (fs.statSync(file).mode & 0o777) === mode;
  if (current === content && modeMatches) return false;
  writeFileAtomic(file, content, mode);
  return true;
}

export const readJsonFile = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);
