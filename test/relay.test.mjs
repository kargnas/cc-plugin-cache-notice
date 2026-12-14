import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { responseLine, summaryLine } from "../src/lines.mjs";
import { createLineRelay, unhideCacheNotice } from "../src/relay.mjs";
import { ROOT } from "./helpers.mjs";

const notice = (content, extra = {}) => JSON.stringify({ type: "system", subtype: "informational", level: "notice", content, uuid: "u-1", session_id: "s-1", ...extra });
const ids = () => {
  let next = 0;
  return () => `new-${(next += 1)}`;
};
const contents = (lines) => lines.map((line) => JSON.parse(line).content);

test("the wrapper removes the hook name only from cache notice lines and leaves other notices alone", () => {
  assert.deepEqual(contents(unhideCacheNotice(notice("Stop says: 🔴 1.9% ｜ ✍️ 200K ｜ x"))), ["🔴 1.9% ｜ ✍️ 200K ｜ x"]);
  assert.deepEqual(contents(unhideCacheNotice(notice("PostToolBatch says: 🟢 99.9% ｜ ✍️ 560"))), ["🟢 99.9% ｜ ✍️ 560"]);
  assert.deepEqual(contents(unhideCacheNotice(notice("SessionStart:compact says: 🟢 99.2% ｜ ✍️ 2.5K"))), ["🟢 99.2% ｜ ✍️ 2.5K"]);
  assert.equal(unhideCacheNotice(notice("Stop says: other hook")), null);
  assert.equal(unhideCacheNotice(notice("Stop says: other hook mentions 🔴 later")), null);
  assert.equal(unhideCacheNotice("🔴 1.9% in plain text"), null);
});

test("a multi-line notice, where Claude Code prefixes every line, becomes one notice per line with its own uuid", () => {
  assert.equal(unhideCacheNotice(notice("Stop says: ZZA line1\nStop says: ZZB line2")), null, "the measured shape from another hook passes through");
  const turn = { responses: 5, read: 6_300_000, write: 245_000, hit: 96.3, status: "kept", broke: 1, duration: 252_000 };
  const broke = { model: "claude-opus-5-5", read: 4_000, write: 200_000, hit: 1.9, since: 95_000, status: "broke", cause: { kind: "effort", from: "xhigh", to: "high" } };
  const lines = [responseLine(broke, { format: "detailed", language: "ko" }), summaryLine(turn, { format: "detailed", language: "ko" })];
  const out = unhideCacheNotice(notice(lines.map((line) => `Stop says: ${line}`).join("\n")), ids()).map((line) => JSON.parse(line));
  assert.deepEqual(out.map(({ content }) => content), lines);
  assert.deepEqual(out.map(({ uuid }) => uuid), ["u-1", "new-1"]);
  for (const message of out) assert.deepEqual({ ...message, content: undefined, uuid: undefined }, { type: "system", subtype: "informational", level: "notice", session_id: "s-1", content: undefined, uuid: undefined });
  const mixed = unhideCacheNotice(notice("Stop says: 🔴 1.9%\nStop says: from another hook"), ids());
  assert.deepEqual(contents(mixed), ["🔴 1.9%", "Stop says: from another hook"]);
});

test("the wrapper unhides lines in every language because it matches the leading emoji", () => {
  const broke = { model: "claude-opus-5-5", read: 4_000, write: 200_000, hit: 1.9, since: 95_000, status: "broke", cause: { kind: "effort", from: "xhigh", to: "high" } };
  const turn = { responses: 7, read: 6_300_000, write: 245_000, hit: 96.3, status: "kept", broke: 1, duration: 252_000 };
  for (const language of ["ko", "zh-CN", "ja"]) {
    const lines = [responseLine(broke, { format: "detailed", language }), summaryLine(turn, { format: "compact", language }), summaryLine(turn, { format: "compact", language }, { running: true })];
    assert.deepEqual(contents(unhideCacheNotice(notice(lines.map((line) => `PostToolBatch says: ${line}`).join("\n")))), lines, language);
  }
});

test("the relay rewrites notice lines and passes every other byte through across chunk boundaries", () => {
  const written = [];
  const other = Buffer.from(`${JSON.stringify({ type: "assistant", text: "한글 🔴 1.9% 인용" })}\n`);
  const alert = Buffer.from(`${notice("Stop says: 🔴 y\nStop says: 📊 z")}\n`);
  const all = Buffer.concat([other, alert, Buffer.from("tail")]);
  for (const cut of [3, other.length + 5, other.length + alert.indexOf(Buffer.from("🔴")) + 2]) {
    written.length = 0;
    const relay = createLineRelay((buffer) => written.push(buffer));
    relay.push(all.subarray(0, cut));
    relay.push(all.subarray(cut));
    relay.end();
    const out = Buffer.concat(written).toString("utf8").split("\n");
    assert.equal(out[0], other.toString("utf8").trimEnd());
    assert.deepEqual([JSON.parse(out[1]).content, JSON.parse(out[2]).content], ["🔴 y", "📊 z"]);
    assert.equal(out[3], "tail");
  }
});

test("the relay passes stdin to the child and exits with the child's exit code", () => {
  const child = `process.stdin.on("data", (d) => process.stdout.write(${JSON.stringify(notice("Stop says: 🔴 z"))} + "\\n" + d)); process.stdin.on("end", () => process.exit(7));`;
  const result = spawnSync("node", [path.join(ROOT, "src", "t3-claude.mjs"), "node", "-e", child], { input: "from-t3\n" });
  assert.equal(result.status, 7);
  const [first, second] = result.stdout.toString("utf8").split("\n");
  assert.equal(JSON.parse(first).content, "🔴 z");
  assert.equal(second, "from-t3");
});
