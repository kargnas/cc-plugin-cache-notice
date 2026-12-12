import fs from "node:fs";
import path from "node:path";
import { RETENTION_MS } from "./counts.mjs";
import { ensureParent, writeFileAtomic } from "./files.mjs";

export const HISTORY_VERSION = 1;
const PRUNE_SLACK_MS = 86_400_000;

export function historyEntry({ pair, stats, input, device, push, pluginVersion = null }) {
  return {
    v: HISTORY_VERSION,
    at: new Date(pair.latest.at).toISOString(),
    device,
    session: input.session_id ?? null,
    responseId: pair.latest.id,
    model: stats.model,
    read: stats.read,
    write: stats.write,
    input: stats.input,
    hit: stats.hit,
    advisor: stats.advisor,
    cause: stats.cause,
    project: input.cwd ? path.basename(input.cwd) : null,
    push,
    pluginVersion,
  };
}

const SEED_CAUSES = {
  expired: (reason) => ({ kind: "expired", gapMs: reason.gap, lifetimeMs: reason.lifetime }),
  compacted: () => ({ kind: "compaction" }),
  model: (reason) => ({ kind: "model", from: reason.from, to: reason.to }),
  effort: (reason) => ({ kind: "effort", from: reason.from, to: reason.to }),
  new: () => ({ kind: "first" }),
};

export function migrateSeedEntry(entry, device) {
  return {
    v: HISTORY_VERSION,
    at: new Date(entry.at).toISOString(),
    device,
    session: null,
    responseId: entry.responseId ?? null,
    model: entry.model ?? null,
    read: entry.read ?? null,
    write: entry.write ?? null,
    input: null,
    hit: entry.hit ?? null,
    cause: SEED_CAUSES[entry.reason?.kind]?.(entry.reason) ?? { kind: "unknown" },
    project: entry.cwd ? path.basename(entry.cwd) : null,
    push: entry.push ?? "off",
  };
}

const serialize = (entries) => (entries.length ? `${entries.map((entry) => JSON.stringify(entry)).join("\n")}\n` : "");

function loadEntries(file, device) {
  if (!fs.existsSync(file)) return [];
  const entries = fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
  if (entries.every((entry) => entry.v === HISTORY_VERSION)) return entries;
  const migrated = entries.map((entry) => (entry.v === HISTORY_VERSION ? entry : migrateSeedEntry(entry, device)));
  writeFileAtomic(file, serialize(migrated));
  return migrated;
}

function firstLine(file) {
  const fd = fs.openSync(file, "r");
  try {
    const chunk = Buffer.alloc(4096);
    let text = "";
    for (let position = 0; !text.includes("\n"); position += chunk.length) {
      const read = fs.readSync(fd, chunk, 0, chunk.length, position);
      if (read === 0) break;
      text += chunk.toString("utf8", 0, read);
    }
    return text.split("\n")[0];
  } finally {
    fs.closeSync(fd);
  }
}

export function appendHistory(file, entry, device, { now = Date.now() } = {}) {
  ensureParent(file);
  fs.appendFileSync(file, `${JSON.stringify(entry)}\n`, { mode: 0o600 });
  if (Date.parse(JSON.parse(firstLine(file)).at) >= now - RETENTION_MS - PRUNE_SLACK_MS) return;
  writeFileAtomic(file, serialize(loadEntries(file, device).filter((kept) => Date.parse(kept.at) >= now - RETENTION_MS)));
}

export function readHistory(file, since, device) {
  const entries = loadEntries(file, device);
  const oldest = entries.reduce((min, entry) => Math.min(min, Date.parse(entry.at)), Infinity);
  return {
    entries: entries.filter((entry) => since === null || Date.parse(entry.at) >= since).reverse(),
    recordedFrom: Number.isFinite(oldest) ? new Date(oldest).toISOString() : null,
  };
}
