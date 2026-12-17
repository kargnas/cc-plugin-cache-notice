import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { readHistory } from "../src/history.mjs";
import { runNotice } from "../src/notice.mjs";
import { pluginVersion } from "../src/plugin.mjs";
import { readSession, writeSessionOverrides } from "../src/sessions.mjs";
import { waitForCompaction } from "../src/transcript.mjs";
import { MINUTE, ROOT, T0, apiRequest, appendModelCalls, compaction, entry, modelCallLines, requestShape, synthetic, tempData, transcript, userLine } from "./helpers.mjs";

const HOOK = path.join(ROOT, "src", "hook.mjs");

function runHook(paths, settings, input) {
  if (settings) {
    fs.mkdirSync(paths.data, { recursive: true });
    fs.writeFileSync(paths.settings, JSON.stringify(settings));
  }
  const result = spawnSync("node", [HOOK, "--data", paths.data], { input: JSON.stringify(input) });
  assert.equal(result.status, 0, result.stderr.toString());
  const out = result.stdout.toString();
  return { out, lines: out ? JSON.parse(out).systemMessage.split("\n") : [] };
}

const filesUnder = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) => (item.isDirectory() ? filesUnder(path.join(dir, item.name)) : [path.join(dir, item.name)])) : []);

test("the hook writes the response line and the turn summary in the chosen language as one systemMessage and records the break", () => {
  const paths = tempData();
  const file = transcript([
    userLine("p1", T0 - 30_000, "prompt"),
    entry("msg_a", T0, { read: 0, write: 200_000 }, { effort: "xhigh", content: [{ type: "tool_use", id: "t1" }] }),
    userLine("p1", T0 + 10_000),
    entry("msg_b", T0 + MINUTE, { read: 10_000, write: 195_000 }, { effort: "high", branch: "feat/demo", content: [{ type: "text", text: "done" }] }),
  ]);
  const { lines } = runHook(paths, { responseLines: "all", turnSummary: "end", language: "ko" }, { hook_event_name: "Stop", transcript_path: file, prompt_id: "p1", session_id: "session-1", cwd: "/tmp/project-x" });
  assert.deepEqual(lines, ["🔴 4.8% ｜ 📥 10,000 ｜ ✍️ 195,000 ｜ ⏳ 1시간 ｜ ⏱ 1분 ｜ opus-5-5 ｜ 캐시 깨짐: effort xhigh→high", "📊 응답 2 ｜ 🟡 2.4% ｜ 📥 10,000 ｜ ✍️ 395,000 ｜ 🔴 1 ｜ ⏱ 1분 30초"]);
  const device = JSON.parse(fs.readFileSync(paths.device, "utf8"));
  assert.deepEqual(readHistory(paths.history, null, device.id).entries, [
    {
      v: 1,
      at: new Date(T0 + MINUTE).toISOString(),
      device: device.id,
      session: "session-1",
      responseId: "msg_b",
      model: "claude-opus-5-5",
      read: 10_000,
      write: 195_000,
      input: 4,
      hit: 4.8,
      advisor: false,
      cause: { kind: "effort", from: "xhigh", to: "high" },
      project: "project-x",
      push: "off",
      pluginVersion: pluginVersion(ROOT),
    },
  ]);
  assert.deepEqual(JSON.parse(fs.readFileSync(paths.counts, "utf8")), { "2026-12-10T09": { responses: 1, breaks: 1 } });
  const meta = readSession(paths.sessions, "session-1");
  assert.deepEqual([meta.id, meta.project, meta.gitBranch, meta.model], ["session-1", "project-x", "feat/demo", "claude-opus-5-5"]);
});

test("per-session overrides control chat lines per session without changing counts, history, push, or other sessions", async () => {
  const paths = tempData();
  fs.mkdirSync(paths.data, { recursive: true });
  fs.writeFileSync(paths.settings, JSON.stringify({ responseLines: "all", notifyOnToolResponses: true, notifyOnFinalResponse: true, pushNotification: "all", ntfyTopic: "topic" }));
  const toolFile = transcript([
    userLine("p1", T0 - 30_000, "prompt"),
    entry("msg_a", T0, { read: 0, write: 200_000 }, { content: [{ type: "tool_use", id: "toolu_a" }] }),
  ]);
  const stopFile = transcript([
    userLine("p1", T0 - 30_000, "prompt"),
    entry("msg_a", T0, { read: 0, write: 200_000 }, { content: [{ type: "tool_use", id: "toolu_a" }] }),
    userLine("p1", T0 + 10_000),
    entry("msg_b", T0 + MINUTE, { read: 10_000, write: 195_000 }, { content: [{ type: "text", text: "done" }] }),
  ]);
  writeSessionOverrides(paths.sessions, "quiet", { responseLines: "off" });
  writeSessionOverrides(paths.sessions, "final-only", { notifyOnToolResponses: false, notifyOnFinalResponse: true });
  const pushes = [];
  const send = async (settings, content) => pushes.push(content);

  const quietStop = await runNotice({ hook_event_name: "Stop", transcript_path: stopFile, prompt_id: "p1", session_id: "quiet", cwd: "/tmp/p" }, { paths, send });
  assert.equal(quietStop, null, "responseLines off hides the chat line for this session");
  assert.equal(pushes.length, 1, "push is unaffected by per-session chat-line overrides");
  const device = JSON.parse(fs.readFileSync(paths.device, "utf8"));
  assert.equal(readHistory(paths.history, null, device.id).entries.length, 1, "history is unaffected");
  assert.deepEqual(JSON.parse(fs.readFileSync(paths.counts, "utf8"))["2026-12-10T09"], { responses: 1, breaks: 1 }, "counts are unaffected");

  const toolQuiet = await runNotice({ hook_event_name: "PostToolBatch", transcript_path: toolFile, prompt_id: "p1", session_id: "final-only", cwd: "/tmp/p", tool_calls: [{ tool_use_id: "toolu_a" }] }, { paths, send });
  assert.equal(toolQuiet, null, "notifyOnToolResponses false hides the tool line for this session");
  const finalShown = await runNotice({ hook_event_name: "Stop", transcript_path: stopFile, prompt_id: "p1", session_id: "final-only", cwd: "/tmp/p" }, { paths, send });
  assert.ok(finalShown?.systemMessage.startsWith("🔴"), "notifyOnFinalResponse true keeps the final line");

  const otherSession = await runNotice({ hook_event_name: "PostToolBatch", transcript_path: toolFile, prompt_id: "p1", session_id: "other", cwd: "/tmp/p", tool_calls: [{ tool_use_id: "toolu_a" }] }, { paths, send });
  assert.ok(otherSession?.systemMessage.startsWith("🟡"), "other sessions still follow global defaults");

  const compactFile = transcript([userLine("p1", T0 - 30_000, "prompt"), entry("msg_a", T0, { read: 300_000, write: 20_000 }), compaction(T0 + 50 * MINUTE)]);
  appendModelCalls(compactFile, modelCallLines("c1", { promptId: "p2", at: T0 + 49 * MINUTE, cache: { read: 318_000, write: 2_000 } }));
  const compactMuted = await runNotice({ hook_event_name: "SessionStart", source: "compact", transcript_path: compactFile, prompt_id: "p2", session_id: "quiet", cwd: "/tmp/p" }, { paths });
  assert.equal(compactMuted, null, "compaction notice follows per-session responseLines override");

  fs.writeFileSync(paths.settings, JSON.stringify({ enabled: false, responseLines: "off" }));
  writeSessionOverrides(paths.sessions, "other", { responseLines: "all" });
  const globallyOff = await runNotice({ hook_event_name: "Stop", transcript_path: stopFile, prompt_id: "p1", session_id: "other", cwd: "/tmp/p" }, { paths });
  assert.equal(globallyOff, null, "global Show notices off still suppresses every session");
});

test("the hour counters count every judged main response, and skip subagent and Claude Code's own responses", async () => {
  const paths = tempData();
  const turn = [userLine("p1", T0 - 30_000, "prompt"), entry("msg_a", T0, { read: 0, write: 200_000 }, { content: [{ type: "tool_use", id: "t1" }] }), userLine("p1", T0 + 10_000)];
  const stop = (lines, extra = {}) => runNotice({ hook_event_name: "Stop", transcript_path: transcript(lines), prompt_id: "p1", ...extra }, { paths });
  await stop([...turn, entry("msg_b", T0 + MINUTE, { read: 200_000, write: 1_000 })], { agent_id: "agent-1" });
  await stop([...turn, synthetic("syn_1", T0 + MINUTE)]);
  assert.equal(fs.existsSync(paths.counts), false);
  await stop([...turn, entry("msg_b", T0 + MINUTE, { read: 200_000, write: 1_000 })]);
  await stop([...turn, entry("msg_c", T0 + MINUTE, { read: 5_000, write: 196_000 })]);
  assert.deepEqual(JSON.parse(fs.readFileSync(paths.counts, "utf8")), { "2026-12-10T09": { responses: 2, breaks: 1 } });
});

test("a break whose cause is excluded gets a 🟡 line, and no push, history entry, or break count", async () => {
  const compacted = [
    userLine("p1", T0 - 30_000, "prompt"),
    entry("msg_a", T0, { read: 0, write: 200_000 }, { content: [{ type: "tool_use", id: "t1" }] }),
    userLine("p1", T0 + 10_000),
    compaction(T0 + 90_000),
    entry("msg_b", T0 + 2 * MINUTE, { read: 10_000, write: 195_000 }),
  ];
  const stop = async (excludeCauses) => {
    const paths = tempData();
    fs.mkdirSync(paths.data, { recursive: true });
    fs.writeFileSync(paths.settings, JSON.stringify({ responseLines: "all", turnSummary: "end", pushNotification: "all", ntfyTopic: "topic", excludeCauses }));
    const pushes = [];
    const output = await runNotice({ hook_event_name: "Stop", transcript_path: transcript(compacted), prompt_id: "p1", cwd: "/tmp/p" }, { paths, send: async (settings, content) => pushes.push(content) });
    const [line, summary] = output.systemMessage.split("\n");
    return { line, summaryBroke: summary.includes("🔴"), pushes: pushes.length, history: fs.existsSync(paths.history), counts: JSON.parse(fs.readFileSync(paths.counts, "utf8"))["2026-12-10T09"] };
  };
  assert.deepEqual(await stop(["effort"]), {
    line: "🔴 4.8% ｜ 📥 10,000 ｜ ✍️ 195,000 ｜ ⏳ 1h ｜ ⏱ 2m ｜ opus-5-5 ｜ cache broke: conversation compacted",
    summaryBroke: true,
    pushes: 1,
    history: true,
    counts: { responses: 1, breaks: 1 },
  });
  assert.deepEqual(await stop(["compaction"]), {
    line: "🟡 4.8% ｜ 📥 10,000 ｜ ✍️ 195,000 ｜ ⏳ 1h ｜ ⏱ 2m ｜ opus-5-5 ｜ low hit: conversation compacted",
    summaryBroke: false,
    pushes: 0,
    history: false,
    counts: { responses: 1, breaks: 0 },
  });
});

test("turn summary end shows only after the final response, and every also shows a running summary after tool calls", () => {
  const paths = tempData();
  const file = transcript([
    userLine("p1", T0 - 30_000, "prompt"),
    entry("msg_a", T0, { read: 0, write: 200_000 }, { content: [{ type: "tool_use", id: "toolu_a" }] }),
    userLine("p1", T0 + 10_000),
    entry("msg_b", T0 + MINUTE, { read: 200_000, write: 5_000 }, { content: [{ type: "tool_use", id: "toolu_b" }] }),
  ]);
  const toolInput = { hook_event_name: "PostToolBatch", transcript_path: file, prompt_id: "p1", tool_calls: [{ tool_use_id: "toolu_b" }], cwd: "/tmp/p" };
  const quiet = { responseLines: "off", notifyOnToolResponses: false, notifyOnFinalResponse: false };
  const running = "📈 2 responses ｜ 🟡 49.3% ｜ 📥 200,000 ｜ ✍️ 205,000 ｜ ⏱ 1m 30s";
  assert.deepEqual(runHook(paths, { ...quiet, turnSummary: "every" }, toolInput).lines, [running]);
  assert.deepEqual(runHook(paths, { ...quiet, turnSummary: "end" }, toolInput).lines, []);
  assert.deepEqual(runHook(paths, { ...quiet, turnSummary: "off" }, toolInput).lines, []);
  assert.deepEqual(runHook(paths, { turnSummary: "every", enabled: false }, toolInput).lines, []);
  assert.deepEqual(runHook(paths, { turnSummary: "every" }, { ...toolInput, agent_id: "agent-1" }).lines, []);

  fs.appendFileSync(file, `${userLine("p1", T0 + 70_000)}\n${entry("msg_c", T0 + 2 * MINUTE, { read: 205_000, write: 1_000 }, { content: [{ type: "text", text: "done" }] })}\n`);
  const stopInput = { hook_event_name: "Stop", transcript_path: file, prompt_id: "p1", cwd: "/tmp/p" };
  const final = "📊 3 responses ｜ 🟢 66.2% ｜ 📥 405,000 ｜ ✍️ 206,000 ｜ ⏱ 2m 30s";
  assert.deepEqual(runHook(paths, { ...quiet, turnSummary: "every" }, stopInput).lines, [final]);
  assert.deepEqual(runHook(paths, { ...quiet, turnSummary: "end" }, stopInput).lines, [final]);
  assert.deepEqual(runHook(paths, { ...quiet, turnSummary: "off" }, stopInput).lines, []);
});

test("a compaction gets the line of its summary request, compared with the last main response by the requested model", () => {
  const marker = "SECRET-MARKER-c0mp";
  const gateway = { model: "group/auto-claude-opus-5-5", requested: "auto/claude-opus-5-5", effort: "xhigh" };
  const compact = { promptId: "p2", model: "auto/claude-opus-5-5", effort: "xhigh", instructions: `Summarize ${marker}` };
  const input = { hook_event_name: "SessionStart", source: "compact", prompt_id: "p2", session_id: "s", cwd: "/tmp/p" };
  const run = (cache, settings, { at = T0 + 59 * MINUTE } = {}) => {
    const paths = tempData();
    const file = transcript([
      userLine("p1", T0 - 30_000, "prompt"),
      entry("msg_a", T0 - 5 * MINUTE, { read: 0, write: 300_000 }, { ...gateway, model: "claude-haiku-5-5", requested: "claude-haiku-5-5" }),
      entry("msg_b", T0, { read: 300_000, write: 20_000 }, gateway),
      compaction(at + 100_000),
    ]);
    appendModelCalls(file, [...modelCallLines("web", { source: "WebFetch", promptId: "p1", at: T0 - MINUTE, model: "claude-haiku-5-5", cache: { read: 0, write: 9_000 } }), ...modelCallLines("c1", { ...compact, at, cache })]);
    const { out, lines } = runHook(paths, settings, { ...input, transcript_path: file });
    assert.ok(!out.includes(marker), out);
    for (const written of filesUnder(paths.data)) assert.ok(!fs.readFileSync(written, "utf8").includes(marker), written);
    return { lines, history: fs.existsSync(paths.history), counts: fs.existsSync(paths.counts) };
  };
  assert.deepEqual(run({ read: 318_000, write: 2_500 }, { responseLines: "all" }), { lines: ["🟢 99.2% ｜ 📥 318,000 ｜ ✍️ 2,500 ｜ ⏳ 1h ｜ ⏱ 59m ｜ group/auto-opus-5-5"], history: false, counts: false });
  assert.deepEqual(run({ read: 318_000, write: 2_500 }, {}).lines, []);
  assert.deepEqual(run({ read: 0, write: 320_000 }, {}).lines, ["🔴 0% ｜ 📥 0 ｜ ✍️ 320,000 ｜ ⏳ 1h ｜ ⏱ 59m ｜ group/auto-opus-5-5 ｜ cache broke: cause unknown"]);
  assert.deepEqual(run({ read: 0, write: 320_000 }, {}, { at: T0 + 61 * MINUTE }).lines, []);
  assert.deepEqual(run({ read: 0, write: 320_000 }, { responseLines: "all" }, { at: T0 + 61 * MINUTE }).lines, ["🟡 0% ｜ 📥 0 ｜ ✍️ 320,000 ｜ ⏳ 1h ｜ ⏱ 1h 1m ｜ group/auto-opus-5-5 ｜ low hit: expired 1h 1m > 1h"]);
});

test("the compaction line waits for this prompt's compaction response, and a Claude Code without the record gets no line", async () => {
  const input = { hook_event_name: "SessionStart", source: "compact", prompt_id: "p2" };
  const file = transcript([userLine("p1", T0 - 30_000, "prompt"), entry("msg_a", T0, { read: 300_000, write: 20_000 })]);
  assert.equal(await waitForCompaction(file, input, { waitMs: 0 }), null);
  appendModelCalls(file, modelCallLines("old", { promptId: "p1", at: T0 - 10 * MINUTE, cache: { read: 250_000, write: 3_000 } }));
  await assert.rejects(waitForCompaction(file, input, { waitMs: 60 }), /compaction request of this prompt was not in the model call record after 60 ms/);
  const [sent, prompt, came] = modelCallLines("new", { promptId: "p2", at: T0 + 30 * MINUTE, cache: { read: 310_000, write: 2_000 } });
  appendModelCalls(file, [sent, prompt]);
  const waiting = waitForCompaction(file, input, { waitMs: 2_000 });
  setTimeout(() => appendModelCalls(file, [came]), 80);
  const pair = await waiting;
  assert.equal(pair.latest.firstRequest.cache_read_input_tokens, 310_000);
  assert.equal(pair.previous.id, "msg_a");
  appendModelCalls(file, [
    ...modelCallLines("failed", { promptId: "p3", at: T0 + 40 * MINUTE, answered: false }),
    ...modelCallLines("retry", { promptId: "p3", at: T0 + 41 * MINUTE, withPrompt: false, cache: { read: 0, write: 214_000 } }),
  ]);
  const retried = await waitForCompaction(file, { ...input, prompt_id: "p3" }, { waitMs: 0 });
  assert.deepEqual([retried.latest.at, retried.latest.firstRequest.cache_creation_input_tokens], [T0 + 41 * MINUTE, 214_000]);
  await assert.rejects(waitForCompaction(file, { ...input, source: "resume" }), /do not run on SessionStart with source resume/);
});

test("prompt text, response text, and tool output never reach the hook's output or any file it writes", () => {
  const marker = "SECRET-MARKER-7f3a";
  const paths = tempData();
  const file = transcript([
    userLine("p1", T0 - 30_000, `prompt with ${marker}`),
    requestShape("s1", { system: ["billing header", `prompt ${marker}`], tools: ["SendMessage"], description: marker }),
    apiRequest("r1", { shape: "s1", tail: ["h1"] }),
    entry("msg_a", T0, { read: 0, write: 200_000 }, { content: [{ type: "thinking", thinking: marker }, { type: "text", text: marker }, { type: "tool_use", id: "toolu_a", input: { command: marker } }, { type: "server_tool_use", id: "srvtoolu_a", name: "advisor", input: { note: marker } }, { type: "advisor_tool_result", tool_use_id: "srvtoolu_a", content: { type: "advisor_result", text: marker } }] }),
  ]);
  const settings = { responseLines: "all", turnSummary: "every", history: true };
  const outputs = [runHook(paths, settings, { hook_event_name: "PostToolBatch", transcript_path: file, prompt_id: "p1", session_id: "secret-sess", cwd: "/tmp/p", tool_calls: [{ tool_use_id: "toolu_a", tool_input: { command: marker }, tool_response: marker }] }).out];
  fs.appendFileSync(file, `${userLine("p1", T0 + 10_000, [{ type: "tool_result", tool_use_id: "toolu_a", content: `output ${marker}` }])}\n`);
  fs.appendFileSync(file, `${requestShape("s2", { system: ["billing header", `prompt ${marker}`], tools: ["SendMessage", "Monitor"], description: marker })}\n`);
  fs.appendFileSync(file, `${apiRequest("r2", { shape: "s2", base: "r1", keep: 1, tail: ["h2"] })}\n`);
  fs.appendFileSync(file, `${entry("msg_b", T0 + MINUTE, { read: 10_000, write: 195_000 }, { content: [{ type: "text", text: `answer ${marker}` }] })}\n`);
  outputs.push(runHook(paths, settings, { hook_event_name: "Stop", transcript_path: file, prompt_id: "p1", session_id: "secret-sess", cwd: "/tmp/p", last_assistant_message: `answer ${marker}` }).out);
  assert.ok(fs.existsSync(path.join(paths.sessions, "secret-sess.meta.json")), "session metadata file is checked for secret markers");
  assert.ok(outputs.every(Boolean), "the hook produced lines to check");
  assert.match(outputs[1], /tools \+Monitor/, "the tool name is shown while its description is not");
  fs.appendFileSync(file, `{"type":"assistant","broken ${marker}\n`);
  runHook(paths, settings, { hook_event_name: "Stop", transcript_path: file, prompt_id: "p1", cwd: "/tmp/p" });
  assert.ok(fs.readFileSync(paths.log, "utf8").includes("not valid JSON"), "the malformed line was reported");
  for (const out of outputs) assert.ok(!out.includes(marker), out);
  for (const written of filesUnder(paths.data)) assert.ok(!fs.readFileSync(written, "utf8").includes(marker), written);
});

test("an internal error exits 0, prints nothing, and is logged in server.log", () => {
  const paths = tempData();
  fs.mkdirSync(paths.data, { recursive: true });
  fs.writeFileSync(paths.settings, JSON.stringify({ staleKey: true }));
  const file = transcript([userLine("p1", T0, "x"), entry("msg_a", T0 + MINUTE, { read: 0, write: 200_000 })]);
  const { out } = runHook(paths, null, { hook_event_name: "Stop", transcript_path: file, prompt_id: "p1" });
  assert.equal(out, "");
  assert.match(fs.readFileSync(paths.log, "utf8"), /Stop hook: SettingsError: Unknown settings: staleKey/);
  const garbage = spawnSync("node", [HOOK, "--data", paths.data], { input: "not json" });
  assert.equal(garbage.status, 0);
  assert.equal(garbage.stdout.toString(), "");
  assert.match(fs.readFileSync(paths.log, "utf8"), /unknown hook: Error: the hook input is not valid JSON/);
});

test("a device.json that a power loss left empty or zeroed is logged and replaced, and the line and the history still work", () => {
  for (const leftover of ["", "\0\0\0\0"]) {
    const paths = tempData();
    fs.mkdirSync(paths.data, { recursive: true });
    fs.writeFileSync(paths.device, leftover);
    const file = transcript([userLine("p1", T0, "x"), entry("msg_a", T0, { read: 0, write: 200_000 }), entry("msg_b", T0 + MINUTE, { read: 10_000, write: 195_000 })]);
    const { lines } = runHook(paths, {}, { hook_event_name: "Stop", transcript_path: file, prompt_id: "p1", session_id: "s", cwd: "/tmp/project-x" });
    assert.equal(lines.length, 1, JSON.stringify(leftover));
    const device = JSON.parse(fs.readFileSync(paths.device, "utf8"));
    assert.equal(typeof device.urlKey, "string");
    assert.equal(fs.statSync(paths.device).mode & 0o777, 0o600);
    assert.equal(readHistory(paths.history, null, device.id).entries.length, 1);
    assert.match(fs.readFileSync(paths.log, "utf8"), /device\.json could not be read, so this device gets a new identity/);
  }
});

test("every hook runs a dist entry in exec form with the data directory and a timeout", () => {
  const { hooks } = JSON.parse(fs.readFileSync(path.join(ROOT, "hooks", "hooks.json"), "utf8"));
  assert.deepEqual(Object.keys(hooks).sort(), ["PostToolBatch", "SessionStart", "Stop"]);
  for (const [event, groups] of Object.entries(hooks)) {
    for (const hook of groups.flatMap((group) => group.hooks)) {
      assert.equal(hook.command, "node", event);
      assert.ok(Number.isInteger(hook.timeout) && hook.timeout > 0 && hook.timeout <= 15, event);
      assert.deepEqual(hook.args.slice(1), ["--data", "${CLAUDE_PLUGIN_DATA}"], event);
      assert.match(hook.args[0], /^\$\{CLAUDE_PLUGIN_ROOT\}\/dist\/[a-z-]+\.mjs$/, event);
      assert.ok(fs.existsSync(path.join(ROOT, hook.args[0].replace("${CLAUDE_PLUGIN_ROOT}/", ""))), event);
    }
  }
});
