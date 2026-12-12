import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { HISTORY_VERSION, appendHistory, readHistory } from "../src/history.mjs";
import { tempDir } from "./helpers.mjs";

const v1 = (index) => ({ v: HISTORY_VERSION, at: new Date(Date.UTC(2026, 11, 10, 9, 0, index)).toISOString(), device: "dev-1", session: "s", responseId: `msg_${index}`, model: "m", read: 1, write: 2, input: 3, hit: 0.5, cause: { kind: "unknown" }, project: "p", push: "off" });
const DAY = 86_400_000;
const T0 = Date.UTC(2026, 8, 1);

test("history is a 0600 file read newest first that keeps 90 days and drops older breaks a day after they expire", () => {
  const file = path.join(tempDir(), "history.jsonl");
  const add = (days, id) => appendHistory(file, { ...v1(0), at: new Date(T0 + days * DAY).toISOString(), responseId: id }, "dev-1", { now: T0 + days * DAY });
  const ids = () => readHistory(file, null, "dev-1").entries.map((entry) => entry.responseId);
  add(0, "day-0");
  add(1, "day-1");
  add(90.5, "day-90.5");
  assert.deepEqual(ids(), ["day-90.5", "day-1", "day-0"], "a break 90.5 days old waits for the next daily cleanup");
  add(91.5, "day-91.5");
  assert.deepEqual(ids(), ["day-91.5", "day-90.5"], "the cleanup drops every break older than 90 days");
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  assert.equal(readHistory(file, Date.now(), "dev-1").recordedFrom, new Date(T0 + 90.5 * DAY).toISOString(), "recordedFrom is the oldest kept break, whatever the window");
  assert.deepEqual(readHistory(path.join(tempDir(), "missing.jsonl"), null, "dev-1"), { entries: [], recordedFrom: null });
});

test("a seed history file is rewritten once into the v1 shape", () => {
  const file = path.join(tempDir(), "history.jsonl");
  const seed = [
    { at: "2026-12-10T09:00:00Z", event: "Stop", model: "claude-opus-5-5", read: 10_000, write: 195_000, reusable: 200_000, reusedPercent: 5, broken: true, push: "off" },
    { at: "2026-12-11T09:00:00.000Z", event: "PostToolBatch", responseId: "msg_x", cwd: "/tmp/project-x", model: "claude-opus-5-5", read: 4_000, write: 200_000, hit: 1.9, reason: { kind: "expired", gap: 720_000, lifetime: 300_000 }, push: "failed: ntfy answered HTTP 403 (forbidden)" },
    { at: "2026-12-11T10:00:00.000Z", event: "Stop", responseId: "msg_y", cwd: "/tmp/p", model: "m", read: 1, write: 2, hit: 3, reason: { kind: "compacted" }, push: "sent" },
    { at: "2026-12-11T11:00:00.000Z", event: "Stop", responseId: "msg_z", cwd: "/tmp/p", model: "m", read: 1, write: 2, hit: 3, reason: { kind: "new" }, push: "off" },
  ];
  fs.writeFileSync(file, `${seed.map((entry) => JSON.stringify(entry)).join("\n")}\n${JSON.stringify(v1(9))}\n`);
  const entries = readHistory(file, null, "dev-1").entries;
  assert.deepEqual(entries.slice(1).reverse(), [
    { v: 1, at: "2026-12-10T09:00:00.000Z", device: "dev-1", session: null, responseId: null, model: "claude-opus-5-5", read: 10_000, write: 195_000, input: null, hit: null, cause: { kind: "unknown" }, project: null, push: "off" },
    { v: 1, at: "2026-12-11T09:00:00.000Z", device: "dev-1", session: null, responseId: "msg_x", model: "claude-opus-5-5", read: 4_000, write: 200_000, input: null, hit: 1.9, cause: { kind: "expired", gapMs: 720_000, lifetimeMs: 300_000 }, project: "project-x", push: "failed: ntfy answered HTTP 403 (forbidden)" },
    { v: 1, at: "2026-12-11T10:00:00.000Z", device: "dev-1", session: null, responseId: "msg_y", model: "m", read: 1, write: 2, input: null, hit: 3, cause: { kind: "compaction" }, project: "p", push: "sent" },
    { v: 1, at: "2026-12-11T11:00:00.000Z", device: "dev-1", session: null, responseId: "msg_z", model: "m", read: 1, write: 2, input: null, hit: 3, cause: { kind: "first" }, project: "p", push: "off" },
  ]);
  assert.deepEqual(entries[0], v1(9), "v1 lines are kept as they are");
  const rewritten = fs.readFileSync(file, "utf8");
  assert.ok(rewritten.split("\n").filter(Boolean).every((line) => JSON.parse(line).v === 1));
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  readHistory(file, null, "dev-2");
  assert.equal(fs.readFileSync(file, "utf8"), rewritten, "a migrated file is not rewritten again");
});
