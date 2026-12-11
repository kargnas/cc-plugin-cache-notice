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

const LOCK_STALE_MS = 5_000;
const LOCK_WAIT_MS = 2_000;
const LOCK_POLL_MS = 10;

function takeLock(lock) {
  try {
    const fd = fs.openSync(lock, "wx", 0o600);
    const { ino } = fs.fstatSync(fd);
    fs.closeSync(fd);
    return ino;
  } catch (error) {
    if (error.code === "EEXIST") return null;
    throw error;
  }
}

const statOrNull = (file) => {
  try {
    return fs.statSync(file);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
};

function breakStaleLock(lock, staleMs) {
  const stale = statOrNull(lock);
  if (!stale || Date.now() - stale.mtimeMs < staleMs) return;
  const moved = `${lock}.${process.pid}.${randomBytes(4).toString("hex")}.stale`;
  try {
    fs.renameSync(lock, moved);
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }
  try {
    if (fs.statSync(moved).ino !== stale.ino) fs.linkSync(moved, lock);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  } finally {
    fs.rmSync(moved, { force: true });
  }
}

function releaseLock(lock, ino) {
  if (statOrNull(lock)?.ino === ino) fs.rmSync(lock, { force: true });
}

export async function withFileLock(lock, task, { waitMs = LOCK_WAIT_MS, staleMs = LOCK_STALE_MS } = {}) {
  ensureParent(lock);
  const deadline = Date.now() + waitMs;
  let ino = takeLock(lock);
  while (ino === null) {
    if (Date.now() >= deadline) throw new Error(`${path.basename(lock)} stayed locked for ${waitMs} ms`);
    breakStaleLock(lock, staleMs);
    await new Promise((resolve) => setTimeout(resolve, LOCK_POLL_MS));
    ino = takeLock(lock);
  }
  try {
    return await task();
  } finally {
    releaseLock(lock, ino);
  }
}
