import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { isSessionId, listSessions, MAX_SESSIONS, OVERRIDDEN_TTL_MS, PLAIN_TTL_MS, pruneSessions, readSession, readSessionOverrides, touchSession, writeSessionOverrides } from "../src/sessions.mjs";
import { applySessionOverrides, SettingsError } from "../src/settings.mjs";
import { DEFAULTS, T0, tempDir } from "./helpers.mjs";

const DAY = 86_400_000;

test("session IDs accept safe identifiers and reject traversal or template placeholders", () => {
  for (const ok of ["s", "session-1", "633013cf-20fe-4401-8a9a-67082ae4d908", "a_b.c"]) assert.equal(isSessionId(ok), true, ok);
  for (const bad of ["", null, undefined, ".", "..", "../etc", "a/b", "a\\b", "a..b", "${CLAUDE_SESSION_ID}", "-leading", "x".repeat(129)]) {
    assert.equal(isSessionId(bad), false, String(bad));
  }
});

test("metadata and overrides live in separate 0600 files, validate through the settings table, and delete the overrides file when cleared", () => {
  const dir = path.join(tempDir(), "sessions");
  assert.deepEqual(readSessionOverrides(dir, "s-1"), {});

  touchSession(dir, { sessionId: "s-1", cwd: "/tmp/projects/demo", model: "claude-opus-5-5", at: T0 });
  touchSession(dir, { sessionId: "s-1", gitBranch: "feat/sessions", at: T0 + 60_000 });
  const metaFile = path.join(dir, "s-1.meta.json");
  assert.equal(fs.statSync(metaFile).mode & 0o777, 0o600);
  assert.deepEqual(readSession(dir, "s-1"), {
    id: "s-1",
    project: "demo",
    gitBranch: "feat/sessions",
    model: "claude-opus-5-5",
    firstSeenAt: new Date(T0).toISOString(),
    lastSeenAt: new Date(T0 + 60_000).toISOString(),
    updatedAt: null,
    overrides: {},
  });

  const saved = writeSessionOverrides(dir, "s-1", { responseLines: "off", notifyOnToolResponses: false }, { now: () => T0 + 120_000 });
  assert.deepEqual(saved, { responseLines: "off", notifyOnToolResponses: false });
  const overridesFile = path.join(dir, "s-1.overrides.json");
  assert.equal(fs.statSync(overridesFile).mode & 0o777, 0o600);
  assert.deepEqual(applySessionOverrides(DEFAULTS, saved), { ...DEFAULTS, responseLines: "off", notifyOnToolResponses: false });

  assert.throws(() => writeSessionOverrides(dir, "s-1", { enabled: false }), { code: "error.unknownKeys", unknownKeys: ["enabled"] });
  assert.throws(() => writeSessionOverrides(dir, "s-1", { responseLines: "sometimes" }), { code: "error.oneOf" });
  assert.throws(() => writeSessionOverrides(dir, "s-1", { notifyOnFinalResponse: "yes" }), { code: "error.boolean" });
  assert.throws(() => writeSessionOverrides(dir, "../escape", { responseLines: "all" }), { code: "error.sessionId" });
  assert.throws(() => writeSessionOverrides(dir, "s-1", null), SettingsError);

  assert.deepEqual(writeSessionOverrides(dir, "s-1", { responseLines: null }), { notifyOnToolResponses: false });
  assert.deepEqual(writeSessionOverrides(dir, "s-1", { notifyOnToolResponses: null }), {});
  assert.equal(fs.existsSync(overridesFile), false, "clearing every override removes the file so hooks hit ENOENT");
  assert.equal(fs.existsSync(metaFile), true, "clearing overrides keeps the session metadata");
});

test("corrupt metadata is replaced cleanly on the next touch, and listSessions includes override-only sessions newest first", () => {
  const dir = path.join(tempDir(), "sessions");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "broken.meta.json"), "\0\0\0");
  touchSession(dir, { sessionId: "broken", cwd: "/tmp/repaired", at: T0 });
  assert.equal(readSession(dir, "broken").project, "repaired");

  writeSessionOverrides(dir, "override-only", { responseLines: "all" }, { now: () => T0 + 5_000 });
  touchSession(dir, { sessionId: "older", cwd: "/tmp/old", at: T0 - 5_000 });
  writeSessionOverrides(dir, "older", { responseLines: "off" }, { now: () => T0 + 10_000 });

  assert.deepEqual(
    listSessions(dir).map(({ id, project, overrides }) => ({ id, project, overrides })),
    [
      { id: "override-only", project: null, overrides: { responseLines: "all" } },
      { id: "broken", project: "repaired", overrides: {} },
      { id: "older", project: "old", overrides: { responseLines: "off" } },
    ],
  );
});

test("pruning drops plain sessions after 7 days, overridden sessions after 30 days, and caps at 200 keeping overridden sessions first", () => {
  const dir = path.join(tempDir(), "sessions");
  const now = T0 + 40 * DAY;
  touchSession(dir, { sessionId: "plain-expired", cwd: "/tmp/a", at: now - PLAIN_TTL_MS - 1_000 });
  touchSession(dir, { sessionId: "plain-fresh", cwd: "/tmp/a", at: now - PLAIN_TTL_MS + 60_000 });
  touchSession(dir, { sessionId: "override-expired", cwd: "/tmp/a", at: now - OVERRIDDEN_TTL_MS - 1_000 });
  writeSessionOverrides(dir, "override-expired", { responseLines: "off" }, { now: () => now - OVERRIDDEN_TTL_MS - 1_000 });
  touchSession(dir, { sessionId: "override-kept", cwd: "/tmp/a", at: now - 20 * DAY });
  writeSessionOverrides(dir, "override-kept", { responseLines: "all" }, { now: () => now - 20 * DAY });

  assert.equal(pruneSessions(dir, { now: () => now }), 2);
  assert.deepEqual(
    listSessions(dir).map(({ id }) => id),
    ["plain-fresh", "override-kept"],
  );

  for (let index = 0; index < MAX_SESSIONS + 5; index += 1) {
    touchSession(dir, { sessionId: `bulk-${String(index).padStart(3, "0")}`, cwd: "/tmp/b", at: now - (MAX_SESSIONS + 5 - index) * 1_000 });
  }
  const removed = pruneSessions(dir, { now: () => now });
  assert.equal(removed, 7);
  const kept = listSessions(dir);
  assert.equal(kept.length, MAX_SESSIONS);
  assert.ok(kept.some(({ id }) => id === "override-kept"), "overridden sessions survive the cap before newer plain sessions");
});
