import { readJsonFile, withFileLock, writeFileAtomic } from "./files.mjs";

const COUNTS_RETENTION_MS = 90 * 86_400_000;

const hourKey = (ms) => new Date(ms).toISOString().slice(0, 13);

export async function countResponse(file, { at, broken }, { now = Date.now() } = {}) {
  await withFileLock(`${file}.lock`, () => {
    const counts = readJsonFile(file) ?? {};
    const hour = hourKey(at);
    const bucket = counts[hour] ?? { responses: 0, breaks: 0 };
    counts[hour] = { responses: bucket.responses + 1, breaks: bucket.breaks + (broken ? 1 : 0) };
    const cutoff = hourKey(now - COUNTS_RETENTION_MS);
    const kept = Object.keys(counts).filter((key) => key >= cutoff).sort();
    writeFileAtomic(file, `${JSON.stringify(Object.fromEntries(kept.map((key) => [key, counts[key]])))}\n`);
  });
}

export function readCounts(file, since) {
  const first = since === null ? "" : hourKey(since);
  const hours = Object.entries(readJsonFile(file) ?? {}).sort(([a], [b]) => (a < b ? -1 : 1));
  return { counts: Object.fromEntries(hours.filter(([hour]) => hour >= first)), countedFrom: hours[0]?.[0] ?? null };
}
