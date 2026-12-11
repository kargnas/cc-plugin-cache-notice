import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { CAUSES, findCause } from "../src/causes.mjs";
import { cacheBreak, cacheReuse, turnSummary } from "../src/judge.mjs";
import { causeText, responseLine, summaryLine } from "../src/lines.mjs";
import { CACHE_REUSE_RULE, isCacheReuseBreak, promptTokens } from "../src/rule.mjs";
import { historyEntry } from "../src/history.mjs";
import { latestResponsePair, turnPairs, waitForResponse, withRequestChange } from "../src/transcript.mjs";
import { DEFAULTS, KO, MINUTE, T0, advisorEntries, apiRequest, compaction, entry, requestShape, settingsWith, synthetic, transcript, usage, userLine } from "./helpers.mjs";

const judged = (file) => withRequestChange(file, latestResponsePair(file));
const lastStats = (lines, settings = DEFAULTS) => cacheReuse(judged(transcript(lines)), settings);

test("a response that rereads 5% of a 1-hour cache written 30 minutes earlier is reported as a break", () => {
  const file = transcript([entry("msg_a", T0, { read: 0, write: 200_000 }), entry("msg_b", T0 + 30 * MINUTE, { read: 10_000, write: 195_000 })]);
  assert.equal(responseLine(cacheBreak(latestResponsePair(file), DEFAULTS), DEFAULTS), "🔴 4.8% ｜ 📥 10,000 ｜ ✍️ 195,000 ｜ ⏳ 1h ｜ ⏱ 30m ｜ opus-5-5 ｜ cache broke: cause unknown");
});

test("no break is judged when the cache expired, the reusable cache is small, or the cache was reused", () => {
  const expired = transcript([entry("msg_a", T0, { read: 0, write: 200_000, oneHour: false }), entry("msg_b", T0 + 6 * MINUTE, { read: 0, write: 200_000 })]);
  assert.equal(cacheBreak(latestResponsePair(expired), DEFAULTS), null);
  const small = transcript([entry("msg_a", T0, { read: 0, write: 40_000 }), entry("msg_b", T0 + MINUTE, { read: 0, write: 40_000 })]);
  assert.equal(cacheBreak(latestResponsePair(small), DEFAULTS), null);
  const reused = transcript([entry("msg_a", T0, { read: 0, write: 200_000 }), entry("msg_b", T0 + MINUTE, { read: 150_000, write: 50_000 })]);
  assert.equal(cacheBreak(latestResponsePair(reused), DEFAULTS), null);
});

test("the lines of one response count once, the break is judged against the same model, and subagent responses are skipped", () => {
  const file = transcript([
    entry("msg_a", T0, { read: 0, write: 200_000 }),
    entry("msg_haiku", T0 + MINUTE, { read: 0, write: 300_000 }, { model: "claude-haiku-5-5" }),
    entry("msg_side", T0 + MINUTE, { read: 0, write: 300_000 }, { sidechain: true }),
    entry("msg_b", T0 + 2 * MINUTE, { read: 10_000, write: 195_000 }, { content: [{ type: "text", text: "first" }], stop: "tool_use" }),
    entry("msg_b", T0 + 2 * MINUTE, { read: 10_000, write: 195_000 }, { content: [{ type: "tool_use", id: "toolu_1" }] }),
  ]);
  const pair = latestResponsePair(file);
  assert.equal(pair.sameModel.id, "msg_a");
  assert.equal(pair.previous.id, "msg_haiku");
  assert.deepEqual([...pair.latest.blockTypes].sort(), ["text", "tool_use"]);
  assert.deepEqual([...pair.latest.toolUseIds], ["toolu_1"]);
});

test("a last line without a newline is still being written and is not read", () => {
  const partial = entry("msg_b", T0 + MINUTE, { read: 10_000, write: 195_000 });
  const file = transcript([entry("msg_a", T0, { read: 0, write: 200_000 }), partial.slice(0, 40)], { trailingNewline: false });
  assert.equal(latestResponsePair(file).latest.id, "msg_a");
});

test("the previous response is found in a transcript larger than 1 MiB", () => {
  const filler = JSON.stringify({ type: "user", message: { content: "x".repeat(700_000) } });
  const file = transcript([entry("msg_a", T0, { read: 0, write: 200_000 }), filler, filler, entry("msg_b", T0 + MINUTE, { read: 10_000, write: 195_000 })]);
  assert.equal(latestResponsePair(file).previous.id, "msg_a");
});

test("PostToolBatch waits for the response with its tool calls to reach the transcript", async () => {
  const file = transcript([entry("msg_a", T0, { read: 0, write: 200_000 }, { content: [{ type: "tool_use", id: "toolu_a" }] })]);
  setTimeout(() => fs.appendFileSync(file, `${entry("msg_b", T0 + MINUTE, { read: 5_000, write: 200_000 }, { content: [{ type: "tool_use", id: "toolu_b" }] })}\n`), 100);
  const pair = await waitForResponse(file, { hook_event_name: "PostToolBatch", tool_calls: [{ tool_use_id: "toolu_b" }] });
  assert.equal(pair.latest.id, "msg_b");
  assert.equal(cacheBreak(pair, DEFAULTS).hit, 2.4);
  await assert.rejects(waitForResponse(file, { hook_event_name: "PostToolBatch", tool_calls: [{ tool_use_id: "toolu_never" }] }, { waitMs: 100 }), /not in the transcript/);
});

const stopInput = (extra = {}) => ({ hook_event_name: "Stop", prompt_id: "p2", ...extra });

test("Stop judges the final response of its turn, found by turn position and stop reason", async () => {
  const turn = [userLine("p1", T0 - 30_000, "earlier"), entry("msg_prev", T0, { read: 0, write: 200_000 }), userLine("p2", T0 + 10_000, "now")];
  const toolCall = entry("msg_tool", T0 + MINUTE, { read: 200_000, write: 1_000 }, { content: [{ type: "tool_use", id: "t1" }] });
  const final = entry("msg_final", T0 + 2 * MINUTE, { read: 201_000, write: 500 });
  const quick = { waitMs: 60 };
  await assert.rejects(waitForResponse(transcript(turn), stopInput(), quick), /not in the transcript/, "the previous turn's answer is not this turn's");
  await assert.rejects(waitForResponse(transcript([...turn, toolCall]), stopInput(), quick), /not in the transcript/, "a response that called a tool is not final");
  await assert.rejects(waitForResponse(transcript([...turn, toolCall, userLine("p2", T0 + 70_000)]), stopInput(), quick), /not in the transcript/);
  assert.equal((await waitForResponse(transcript([...turn, toolCall, userLine("p2", T0 + 70_000), final]), stopInput(), quick)).latest.id, "msg_final");
  const thinkingOnly = entry("msg_think", T0 + MINUTE, { read: 200_000, write: 1_000 }, { content: [{ type: "thinking", thinking: "" }] });
  await assert.rejects(waitForResponse(transcript([...turn, thinkingOnly]), stopInput(), quick), /not in the transcript/, "a response without text is not final");
  const cut = entry("msg_cut", T0 + MINUTE, { read: 200_000, write: 1_000 }, { stop: "max_tokens" });
  await assert.rejects(waitForResponse(transcript([...turn, cut]), stopInput(), quick), /not in the transcript/, "max_tokens continues the turn");
});

test("Stop ignores another hook's feedback written after the final response, except when Claude is answering that feedback", async () => {
  const lines = [userLine("p2", T0, "now"), entry("msg_final", T0 + MINUTE, { read: 0, write: 200_000 }), userLine("p2", T0 + 70_000, "hook feedback", { meta: true })];
  assert.equal((await waitForResponse(transcript(lines), stopInput(), { waitMs: 60 })).latest.id, "msg_final");
  await assert.rejects(waitForResponse(transcript(lines), stopInput({ stop_hook_active: true }), { waitMs: 60 }), /not in the transcript/);
  const answered = [...lines, entry("msg_again", T0 + 2 * MINUTE, { read: 200_000, write: 300 })];
  assert.equal((await waitForResponse(transcript(answered), stopInput({ stop_hook_active: true }), { waitMs: 60 })).latest.id, "msg_again");
  await assert.rejects(waitForResponse(transcript(lines), { hook_event_name: "Stop" }, { waitMs: 60 }), /no prompt_id/);
});

const response = (fields) => ({ ...fields, firstRequest: fields.usage, lastRequest: fields.usage });

test("the default judgement equals isCacheReuseBreak with CACHE_REUSE_RULE", () => {
  assert.equal(DEFAULTS.breakBelowPercent, CACHE_REUSE_RULE.minReusePercent);
  assert.equal(DEFAULTS.minReusableTokens, CACHE_REUSE_RULE.minReusableTokens);
  for (const previous of [40_000, 50_000, 120_000, 400_000]) {
    for (const read of [0, 24_999, 25_000, 60_000, 199_999]) {
      for (const write of [1_000, 150_000]) {
        const earlier = response({ at: T0, model: "m", usage: usage({ read: 0, write: previous }) });
        const pair = { previous: earlier, sameModel: earlier, compacted: false, latest: response({ at: T0 + MINUTE, model: "m", usage: { input_tokens: 4, cache_read_input_tokens: read, cache_creation_input_tokens: write } }) };
        assert.equal(cacheBreak(pair, DEFAULTS) !== null, isCacheReuseBreak(previous, promptTokens(4, read, write), read), `previous=${previous} read=${read} write=${write}`);
      }
    }
  }
});

test("the threshold, the rewrite minimum, and ignored models from settings change the judgement", () => {
  const model = "Group/Claude-Opus-5-5";
  const pair = latestResponsePair(transcript([entry("msg_a", T0, { read: 0, write: 200_000 }, { model }), entry("msg_b", T0 + MINUTE, { read: 120_000, write: 80_000 }, { model })]));
  assert.equal(cacheBreak(pair, DEFAULTS), null);
  const strict = settingsWith({ breakBelowPercent: 80 });
  assert.equal(cacheBreak(pair, strict).hit, 59.9);
  assert.equal(cacheBreak(pair, settingsWith({ breakBelowPercent: 80, minRewrittenTokens: 100_000 })), null);
  assert.equal(cacheBreak(pair, settingsWith({ breakBelowPercent: 80, ignoreModels: ["claude-opus"] })), null);
  assert.equal(cacheReuse(pair, settingsWith({ breakBelowPercent: 80, excludeCauses: ["unknown"] })).status, "low");
  assert.equal(cacheReuse(pair, settingsWith({ breakBelowPercent: 80, excludeCauses: ["compaction"] })).status, "broke");
  assert.equal(responseLine(cacheBreak(pair, strict), { ...strict, format: "compact" }), "🔴 59.9% ｜ ✍️ 80K ｜ cause unknown");
  assert.equal(responseLine(cacheBreak(pair, strict), strict), "🔴 59.9% ｜ 📥 120,000 ｜ ✍️ 80,000 ｜ ⏳ 1h ｜ ⏱ 1m ｜ Group/Opus-5-5 ｜ cache broke: cause unknown");
});

test("kept responses and responses with nothing to compare also get a line", () => {
  const stats = lastStats([entry("msg_a", T0, { read: 0, write: 200_000 }), entry("msg_b", T0 + MINUTE, { read: 198_000, write: 1_400 })]);
  assert.equal(stats.status, "kept");
  assert.equal(stats.cause, null);
  assert.equal(responseLine(stats, DEFAULTS), "🟢 99.2% ｜ 📥 198,000 ｜ ✍️ 1,400 ｜ ⏳ 1h ｜ ⏱ 1m ｜ opus-5-5");
  assert.equal(responseLine(stats, { ...DEFAULTS, format: "compact" }), "🟢 99.2% ｜ ✍️ 1.4K");
  const first = lastStats([entry("msg_a", T0, { read: 0, write: 200_000 })]);
  assert.equal(first.status, "low");
  assert.equal(responseLine(first, DEFAULTS), "🟡 0% ｜ 📥 0 ｜ ✍️ 200,000 ｜ ⏳ 1h ｜ opus-5-5 ｜ low hit: no earlier cache");
  assert.equal(responseLine(first, KO), "🟡 0% ｜ 📥 0 ｜ ✍️ 200,000 ｜ ⏳ 1시간 ｜ opus-5-5 ｜ 적중 낮음: 이전 캐시 없음");
});

test("the line names the lifetime of the cache the response wrote, and leaves it out when the response wrote no cache", () => {
  const line = (cache) => responseLine(lastStats([entry("msg_a", T0, { read: 0, write: 200_000 }), entry("msg_b", T0 + MINUTE, cache)]), DEFAULTS);
  assert.equal(line({ read: 199_000, write: 1_000, oneHour: false }), "🟢 99.4% ｜ 📥 199,000 ｜ ✍️ 1,000 ｜ ⏳ 5m ｜ ⏱ 1m ｜ opus-5-5");
  assert.equal(line({ read: 200_000, write: 0 }), "🟢 99.9% ｜ 📥 200,000 ｜ ✍️ 0 ｜ ⏱ 1m ｜ opus-5-5");
});

test("a turn summary pairs the responses of one promptId with the response before the turn", () => {
  const file = transcript([
    userLine("p1", T0 - 30_000, "earlier prompt"),
    entry("msg_a", T0, { read: 0, write: 200_000 }),
    userLine("p2", T0 + 30_000, "this prompt"),
    entry("msg_b", T0 + MINUTE, { read: 200_000, write: 5_000 }, { content: [{ type: "tool_use", id: "t1" }] }),
    entry("msg_b", T0 + MINUTE, { read: 200_000, write: 5_000 }, { content: [{ type: "text", text: 'mentions "promptId" and "user"' }], stop: "tool_use" }),
    userLine("p2", T0 + 90_000),
    entry("msg_c", T0 + 2 * MINUTE, { read: 0, write: 210_000 }),
  ]);
  const turn = turnPairs(file, "p2");
  assert.equal(turn.startedAt, T0 + 30_000);
  assert.deepEqual(turn.pairs.map(({ latest, previous }) => [latest.id, previous?.id ?? null]), [["msg_b", "msg_a"], ["msg_c", "msg_b"]]);
  const summary = turnSummary(turn, DEFAULTS);
  assert.deepEqual(summary, { responses: 2, read: 200_000, write: 215_000, hit: 48.1, status: "low", broke: 1, duration: 90_000 });
  assert.equal(summaryLine(summary, DEFAULTS), "📊 2 responses ｜ 🟡 48.1% ｜ 📥 200,000 ｜ ✍️ 215,000 ｜ 🔴 1 ｜ ⏱ 1m 30s");
  assert.equal(summaryLine(summary, { ...DEFAULTS, format: "compact" }), "📊 2 responses ｜ 🟡 48.1% ｜ ✍️ 215K ｜ 🔴 1");
  assert.equal(summaryLine(summary, KO), "📊 응답 2 ｜ 🟡 48.1% ｜ 📥 200,000 ｜ ✍️ 215,000 ｜ 🔴 1 ｜ ⏱ 1분 30초");
  assert.equal(summaryLine(summary, DEFAULTS, { running: true }), "📈 2 responses ｜ 🟡 48.1% ｜ 📥 200,000 ｜ ✍️ 215,000 ｜ 🔴 1 ｜ ⏱ 1m 30s");
  assert.equal(summaryLine(summary, KO, { running: true }), "📈 응답 2 ｜ 🟡 48.1% ｜ 📥 200,000 ｜ ✍️ 215,000 ｜ 🔴 1 ｜ ⏱ 1분 30초");
  assert.deepEqual(turnPairs(file, "p-missing").pairs, []);
});

test("the first response after a compaction inside a turn names the compaction as the cause", () => {
  const file = transcript([userLine("p1", T0 - 30_000, "prompt"), entry("msg_a", T0, { read: 0, write: 200_000 }), userLine("p1", T0 + 10_000), compaction(T0 + 90_000), entry("msg_b", T0 + 2 * MINUTE, { read: 20_000, write: 30_000 })]);
  const { pairs } = turnPairs(file, "p1");
  assert.deepEqual(pairs.map(({ latest, compacted }) => [latest.id, compacted]), [["msg_a", false], ["msg_b", true]]);
  assert.deepEqual(cacheReuse(pairs[1], DEFAULTS).cause, { kind: "compaction" });
});

test("the hit rate floors to one decimal, and a turn divides the sums", () => {
  const pair = (input, read, write) => ({ latest: response({ at: T0, model: "m", usage: { input_tokens: input, cache_read_input_tokens: read, cache_creation_input_tokens: write } }), previous: null, sameModel: null, compacted: false });
  const hit = (...tokens) => cacheReuse(pair(...tokens), DEFAULTS).hit;
  assert.equal(hit(1, 999, 0), 99.9);
  assert.equal(hit(5, 9_995, 0), 99.9, "99.95 is floored, not rounded");
  assert.equal(hit(0, 1_000, 0), 100);
  assert.equal(hit(981, 19, 0), 1.9);
  assert.equal(hit(1, 0, 999), 0);
  assert.equal(responseLine(cacheReuse(pair(0, 1_000, 0), DEFAULTS), { ...DEFAULTS, format: "compact" }), "🟢 100% ｜ ✍️ 0");
  assert.equal(turnSummary({ startedAt: T0, pairs: [pair(1, 999, 0), pair(0, 0, 1_000)] }, DEFAULTS).hit, 49.9);
});

const causeOf = (lines) => lastStats(lines).cause;
const prior = entry("msg_a", T0, { read: 0, write: 200_000 }, { effort: "xhigh" });
const fiveMinute = entry("msg_a", T0, { read: 0, write: 200_000, oneHour: false });
const broke = (at, options) => entry("msg_b", at, { read: 10_000, write: 195_000 }, options);

const CAUSE_FACTS = {
  expired: () => {
    const cause = causeOf([fiveMinute, entry("msg_b", T0 + 12 * MINUTE, { read: 0, write: 200_000 })]);
    assert.deepEqual([causeText(cause, "en"), causeText(cause, "ko")], ["expired 12m > 5m", "만료 12분 > 5분"]);
    assert.equal(causeOf([fiveMinute, compaction(T0 + MINUTE), broke(T0 + 12 * MINUTE)]).kind, "expired", "expiry comes before compaction");
  },
  compaction: () => {
    const cause = causeOf([prior, compaction(T0 + MINUTE), broke(T0 + 2 * MINUTE, { effort: "xhigh" })]);
    assert.deepEqual([causeText(cause, "en"), causeText(cause, "ko")], ["conversation compacted", "대화 압축됨"]);
  },
  system: () => {
    const edited = requestShape("s2", { system: ["billing header", "edited prompt"] });
    const cause = causeOf([requestShape("s1"), apiRequest("r1", { shape: "s1", tail: ["m1"] }), prior, edited, apiRequest("r2", { shape: "s2", base: "r1", keep: 1, tail: ["m2"] }), broke(T0 + MINUTE, { effort: "xhigh" })]);
    assert.deepEqual([causeText(cause, "en"), causeText(cause, "ko")], ["system prompt changed", "시스템 프롬프트 바뀜"]);
    const header = requestShape("s2", { system: ["another billing header", "main prompt"] });
    assert.equal(causeOf([requestShape("s1"), apiRequest("r1", { shape: "s1", tail: ["m1"] }), prior, header, apiRequest("r2", { shape: "s2", base: "r1", keep: 1, tail: ["m2"] }), broke(T0 + MINUTE, { effort: "xhigh" })]).kind, "unknown", "the billing header in system block 0 is not the system prompt");
  },
  tools: () => {
    const before = [requestShape("s1"), apiRequest("r1", { shape: "s1", tail: ["m1"] })];
    const after = (tools) => [requestShape("s2", { tools }), apiRequest("r2", { shape: "s2", base: "r1", keep: 1, tail: ["m2"] })];
    const observed = lastStats([...before, entry("msg_a", T0, { read: 247_000, write: 1_200 }), ...after(["Bash", "Read", "SendMessage"]), entry("msg_b", T0 + 30_000, { read: 24_785, write: 192_635 })]);
    assert.deepEqual(observed.cause, { kind: "tools", added: ["SendMessage"], removed: [] });
    assert.equal(responseLine(observed, DEFAULTS), "🔴 11.3% ｜ 📥 24,785 ｜ ✍️ 192,635 ｜ ⏳ 1h ｜ ⏱ 30s ｜ opus-5-5 ｜ cache broke: tools +SendMessage");
    assert.equal(responseLine(observed, KO), "🔴 11.3% ｜ 📥 24,785 ｜ ✍️ 192,635 ｜ ⏳ 1시간 ｜ ⏱ 30초 ｜ opus-5-5 ｜ 캐시 깨짐: 도구 +SendMessage");

    const mcp = causeOf([requestShape("s1", { tools: ["Bash", "mcp__notion__notion-search"] }), apiRequest("r1", { shape: "s1", tail: ["m1"] }), prior, ...after(["Bash", "mcp__exa__web_search_exa", "mcp__exa__web_fetch_exa", "WebFetch"]), broke(T0 + MINUTE, { effort: "xhigh" })]);
    assert.deepEqual(mcp, { kind: "tools", added: ["mcp__exa__web_search_exa", "mcp__exa__web_fetch_exa", "WebFetch"], removed: ["mcp__notion__notion-search"] });
    assert.equal(causeText(mcp, "en"), "tools +mcp__exa__web_search_exa +mcp__exa__web_fetch_exa +WebFetch +1");
    assert.equal(causeText({ kind: "tools", added: [], removed: ["Monitor"] }, "ja"), "ツール −Monitor");

    const earlier = [requestShape("s1"), apiRequest("r0", { shape: "s1", tail: ["m0"] }), entry("msg_0", T0 - 2 * MINUTE, { read: 0, write: 190_000 }, { effort: "xhigh" }), apiRequest("r1", { shape: "s1", base: "r0", keep: 1, tail: ["m1"] })];
    assert.equal(causeOf([...earlier, prior, ...after(["Bash", "Read", "SendMessage"]), broke(T0 + MINUTE, { effort: "xhigh" })]).kind, "tools", "the shape of the previous request can be far back in the file");
    assert.equal(causeOf([...before, fiveMinute, ...after(["Bash", "Read", "SendMessage"]), broke(T0 + 12 * MINUTE)]).kind, "expired", "expiry comes before tools");
    assert.equal(causeOf([...before, prior, ...after(["Bash", "Read", "SendMessage"]), broke(T0 + MINUTE, { effort: "high" })]).kind, "tools", "tools come before effort");
    const sameShape = [requestShape("s1"), apiRequest("r1", { shape: "s1", tail: ["m1"] }), prior, apiRequest("r2", { shape: "s1", base: "r1", keep: 1, tail: ["m2"] })];
    assert.deepEqual(causeOf([...sameShape, broke(T0 + MINUTE, { effort: "high" })]), { kind: "effort", from: "xhigh", to: "high" }, "a request with the previous request's shape changed no tools");
  },
  model: () => {
    const haiku = entry("msg_h", T0 + MINUTE, { read: 0, write: 300_000 }, { model: "anthropic/claude-haiku-5-5", effort: "xhigh" });
    const cause = causeOf([prior, haiku, broke(T0 + 2 * MINUTE, { effort: "xhigh" })]);
    assert.deepEqual([causeText(cause, "en"), causeText(cause, "ko")], ["model haiku-5-5→opus-5-5", "모델 haiku-5-5→opus-5-5"]);
  },
  effort: () => {
    const cause = causeOf([prior, broke(T0 + MINUTE, { effort: "high" })]);
    assert.deepEqual([causeText(cause, "en"), causeText(cause, "ko")], ["effort xhigh→high", "effort xhigh→high"]);
    assert.equal(causeOf([entry("msg_a", T0, { read: 0, write: 200_000 }), broke(T0 + MINUTE, { effort: "high" })]).kind, "unknown", "a response without effort is not compared");
  },
  first: () => {
    const cause = causeOf([entry("msg_b", T0, { read: 0, write: 200_000 })]);
    assert.deepEqual([causeText(cause, "en"), causeText(cause, "ko")], ["no earlier cache", "이전 캐시 없음"]);
    assert.equal(causeOf([entry("msg_a", T0, { read: 0, write: 0 }), entry("msg_b", T0 + MINUTE, { read: 0, write: 200_000 })]).kind, "first");
  },
  unchanged: () => {
    const first = [requestShape("s1"), apiRequest("r0", { shape: "s1", tail: ["m1"] }), apiRequest("r1", { shape: "s1", base: "r0", keep: 1, tail: ["m2"] }), prior];
    const latest = (request) => causeOf([...first, apiRequest("r2", { shape: "s1", ...request }), broke(T0 + MINUTE, { effort: "xhigh" })]);
    const cause = latest({ base: "r1", keep: 2, tail: ["m3"] });
    assert.deepEqual([causeText(cause, "en"), causeText(cause, "ko")], ["request unchanged", "요청 변화 없음"]);
    assert.equal(latest({ tail: ["m1", "m2", "m3"] }).kind, "unchanged", "a request rebuilt from scratch with the same blocks");
    assert.equal(latest({ tail: ["m1", "m2-edited", "m3"] }).kind, "unknown", "an earlier message changed");
    assert.equal(latest({ base: "r1", keep: 1, tail: ["m3"] }).kind, "unknown", "the request dropped a block of the previous one");
    assert.equal(latest({ base: "r1", keep: 2, tail: ["m3"], params: { model: "claude-opus-5-5", max_tokens: 32_000 } }).kind, "unknown", "the request settings changed");
  },
};

test("every cause in the table has a fact test, and a transcript without a matching fact gives an unknown cause", () => {
  assert.deepEqual(CAUSES.map(({ kind }) => kind), Object.keys(CAUSE_FACTS));
  for (const check of Object.values(CAUSE_FACTS)) check();
  const unknown = causeOf([entry("msg_a", T0, { read: 0, write: 200_000 }), broke(T0 + MINUTE)]);
  assert.deepEqual(unknown, findCause({ latest: { at: T0 + MINUTE, model: "claude-opus-5-5" }, previous: response({ at: T0, model: "claude-opus-5-5", usage: usage({ read: 0, write: 200_000 }) }), compacted: false }));
  assert.deepEqual([causeText(unknown, "en"), causeText(unknown, "ko")], ["cause unknown", "원인 모름"]);
});

test("responses that Claude Code wrote itself are not judged and are not used as the previous response", () => {
  const pair = latestResponsePair(transcript([entry("msg_a", T0, { read: 0, write: 200_000 }), synthetic("syn_1", T0 + MINUTE), entry("msg_b", T0 + 2 * MINUTE, { read: 199_000, write: 1_000 })]));
  assert.equal(pair.previous.id, "msg_a");
  assert.equal(cacheReuse(pair, DEFAULTS).status, "kept");
  const last = latestResponsePair(transcript([entry("msg_a", T0, { read: 0, write: 200_000 }), synthetic("syn_1", T0 + MINUTE)]));
  assert.equal(last.latest.id, "syn_1");
  assert.equal(cacheReuse(last, DEFAULTS), null);
});

test("lines use the chosen language, while emoji and numbers stay the same in every language", () => {
  const kept = { model: "anthropic/claude-opus-5-5", read: 751_960, write: 560, ttl: 60 * MINUTE, hit: 99.9, since: 8_000, status: "kept", cause: null };
  const low = { model: "group/auto-claude-opus-5-5", read: 22_634, write: 78_515, ttl: 5 * MINUTE, hit: 22.3, since: 256 * MINUTE, status: "low", cause: { kind: "expired", gapMs: 256 * MINUTE, lifetimeMs: 60 * MINUTE } };
  const brokeStats = { model: "claude-opus-5-5", read: 4_000, write: 200_000, ttl: null, hit: 1.9, since: 95_000, status: "broke", cause: { kind: "model", from: "claude-haiku-5-5", to: "claude-opus-5-5" } };
  const turn = { responses: 1, read: 6_300_000, write: 245_000, hit: 96.3, status: "kept", broke: 0, duration: 0 };
  const lines = (settings) => [responseLine(kept, settings), responseLine(low, settings), responseLine(brokeStats, settings), summaryLine(turn, settings)];
  assert.deepEqual(lines(DEFAULTS), [
    "🟢 99.9% ｜ 📥 751,960 ｜ ✍️ 560 ｜ ⏳ 1h ｜ ⏱ 8s ｜ opus-5-5",
    "🟡 22.3% ｜ 📥 22,634 ｜ ✍️ 78,515 ｜ ⏳ 5m ｜ ⏱ 4h 16m ｜ group/auto-opus-5-5 ｜ low hit: expired 4h 16m > 1h",
    "🔴 1.9% ｜ 📥 4,000 ｜ ✍️ 200,000 ｜ ⏱ 1m 35s ｜ opus-5-5 ｜ cache broke: model haiku-5-5→opus-5-5",
    "📊 1 response ｜ 🟢 96.3% ｜ 📥 6,300,000 ｜ ✍️ 245,000 ｜ ⏱ 0s",
  ]);
  assert.deepEqual(lines(KO), [
    "🟢 99.9% ｜ 📥 751,960 ｜ ✍️ 560 ｜ ⏳ 1시간 ｜ ⏱ 8초 ｜ opus-5-5",
    "🟡 22.3% ｜ 📥 22,634 ｜ ✍️ 78,515 ｜ ⏳ 5분 ｜ ⏱ 4시간 16분 ｜ group/auto-opus-5-5 ｜ 적중 낮음: 만료 4시간 16분 > 1시간",
    "🔴 1.9% ｜ 📥 4,000 ｜ ✍️ 200,000 ｜ ⏱ 1분 35초 ｜ opus-5-5 ｜ 캐시 깨짐: 모델 haiku-5-5→opus-5-5",
    "📊 응답 1 ｜ 🟢 96.3% ｜ 📥 6,300,000 ｜ ✍️ 245,000 ｜ ⏱ 0초",
  ]);
  assert.deepEqual(lines({ ...KO, format: "compact" }), ["🟢 99.9% ｜ ✍️ 560", "🟡 22.3% ｜ ✍️ 78.5K ｜ 만료 4시간 16분 > 1시간", "🔴 1.9% ｜ ✍️ 200K ｜ 모델 haiku-5-5→opus-5-5", "📊 응답 1 ｜ 🟢 96.3% ｜ ✍️ 245K"]);
});

test("a response that called the advisor is marked, judged by its first request, and leaves the cache of its last request", () => {
  const lines = [entry("msg_a", T0, { read: 0, write: 200_000 }), ...advisorEntries("msg_b", T0 + MINUTE, [{ read: 0, write: 200_000 }, { read: 200_000, write: 1_000 }])];
  const pair = latestResponsePair(transcript(lines));
  const stats = cacheReuse(pair, DEFAULTS);
  assert.deepEqual([stats.advisor, stats.status, stats.read, stats.write], [true, "broke", 0, 200_000]);
  assert.equal(responseLine(stats, DEFAULTS), "🔴 0% ｜ 📥 0 ｜ ✍️ 200,000 ｜ ⏳ 1h ｜ ⏱ 1m ｜ opus-5-5 ｜ 🔍 advisor ｜ cache broke: cause unknown");
  assert.equal(responseLine(stats, { ...KO, format: "compact" }), "🔴 0% ｜ ✍️ 200K ｜ 🔍 검토자 ｜ 원인 모름");
  assert.equal(historyEntry({ pair, stats, input: {}, device: "d", push: "off" }).advisor, true);
  const firstWroteFiveMinutes = advisorEntries("msg_b", T0 + MINUTE, [{ read: 199_000, write: 1_000, oneHour: false }, { read: 200_000, write: 1_000 }]);
  assert.equal(lastStats([lines[0], ...firstWroteFiveMinutes]).ttl, 5 * MINUTE);

  const next = lastStats([...lines, entry("msg_c", T0 + 2 * MINUTE, { read: 201_000, write: 500 })]);
  assert.deepEqual([next.advisor, next.reusable, next.status], [false, 201_000, "kept"]);
});
