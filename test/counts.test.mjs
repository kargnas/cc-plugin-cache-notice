import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { countResponse } from "../src/counts.mjs";
import { withFileLock } from "../src/files.mjs";
import { ROOT, T0, tempDir } from "./helpers.mjs";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const readCounts = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

test("each judged response adds to its UTC hour, and hours older than 90 days are dropped", async () => {
  const file = path.join(tempDir(), "counts.json");
  fs.writeFileSync(file, JSON.stringify({ "2026-09-10T08": { responses: 9, breaks: 9 }, "2026-09-11T10": { responses: 4, breaks: 1 } }));
  const now = T0 + 30 * 60_000;
  await countResponse(file, { at: T0 + 5 * 60_000, broken: true }, { now });
  await countResponse(file, { at: T0 + 59 * 60_000, broken: false }, { now });
  await countResponse(file, { at: T0 + HOUR, broken: false }, { now });
  assert.deepEqual(readCounts(file), {
    "2026-09-11T10": { responses: 4, breaks: 1 },
    "2026-12-10T09": { responses: 2, breaks: 1 },
    "2026-12-10T10": { responses: 1, breaks: 0 },
  });
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  assert.ok(now - Date.parse("2026-09-10T08:00:00Z") > 90 * DAY);
  assert.deepEqual(fs.readdirSync(path.dirname(file)), ["counts.json"], "no lock or temporary file is left behind");
});

test("hooks counting at the same time in separate processes lose no increment", async () => {
  const file = path.join(tempDir(), "data", "counts.json");
  const module = pathToFileURL(path.join(ROOT, "src", "counts.mjs")).href;
  const processes = 8;
  const each = 25;
  const script = `const { countResponse } = await import(${JSON.stringify(module)});
for (let i = 0; i < ${each}; i += 1) await countResponse(${JSON.stringify(file)}, { at: ${T0}, broken: i % 5 === 0 }, { now: ${T0} });`;
  const runs = Array.from({ length: processes }, () =>
    new Promise((resolve, reject) => {
      const child = spawn(process.execPath, ["--input-type=module", "-e", script], { stdio: ["ignore", "ignore", "pipe"] });
      let stderr = "";
      child.stderr.on("data", (chunk) => (stderr += chunk));
      child.on("error", reject);
      child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(stderr))));
    }),
  );
  await Promise.all(runs);
  assert.deepEqual(readCounts(file), { "2026-12-10T09": { responses: processes * each, breaks: processes * 5 } });
});

test("a lock left by a process that died is taken over, and a live lock is waited for", async () => {
  const dir = tempDir();
  const file = path.join(dir, "counts.json");
  const lock = `${file}.lock`;
  fs.writeFileSync(lock, "");
  const longAgo = new Date(Date.now() - 60_000);
  fs.utimesSync(lock, longAgo, longAgo);
  await countResponse(file, { at: T0, broken: false }, { now: T0 });
  assert.deepEqual(readCounts(file), { "2026-12-10T09": { responses: 1, breaks: 0 } });
  assert.equal(fs.existsSync(lock), false);

  fs.writeFileSync(lock, "");
  await assert.rejects(withFileLock(lock, () => assert.fail("ran while another process held the lock"), { waitMs: 100 }), /counts\.json\.lock stayed locked for 100 ms/);
  assert.equal(fs.existsSync(lock), true, "a live lock is not broken");
  setTimeout(() => fs.rmSync(lock), 50);
  assert.equal(await withFileLock(lock, () => "ran"), "ran");
  assert.equal(fs.existsSync(lock), false);
});
