import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";
import { CHIP_IDS, renderChips, responseLine } from "../src/lines.mjs";
import { placeholderValues, pushContent } from "../src/push-content.mjs";
import { sendPush } from "../src/push.mjs";
import { renderTemplate } from "../src/template.mjs";
import { DEFAULTS, KO, listen, settingsWith } from "./helpers.mjs";

const BROKE = { model: "claude-opus-5-5", read: 4_000, write: 200_000, ttl: 3_600_000, hit: 1.9, since: 95_000, status: "broke", cause: { kind: "effort", from: "xhigh", to: "high" } };
const CONTEXT = { project: "my-project", host: "laptop" };

test("chips mode with the default chips renders the chat line, and chips keep their order", () => {
  assert.equal(pushContent(BROKE, CONTEXT, DEFAULTS).message, responseLine(BROKE, DEFAULTS));
  assert.equal(renderChips(["project", "status", "hit", "host"], BROKE, CONTEXT, DEFAULTS), "my-project ｜ 🔴 1.9% ｜ laptop");
  assert.equal(renderChips(["hit", "status"], BROKE, CONTEXT, DEFAULTS), "1.9% ｜ 🔴");
  assert.equal(renderChips(CHIP_IDS, BROKE, CONTEXT, { ...KO, format: "compact" }), "🔴 1.9% ｜ 📥 4K ｜ ✍️ 200K ｜ ⏳ 1시간 ｜ ⏱ 1분 35초 ｜ opus-5-5 ｜ effort xhigh→high ｜ my-project ｜ laptop");
  assert.equal(renderChips(["status", "since", "cause"], { ...BROKE, since: null, cause: null, status: "kept" }, {}, DEFAULTS), "🟢");
});

test("template mode fills only whitelisted placeholders, once, without evaluating inserted values", () => {
  const values = placeholderValues(BROKE, CONTEXT, KO);
  assert.deepEqual(values, {
    status: "🔴",
    statusText: "캐시 깨짐",
    hit: "1.9%",
    read: "4,000",
    write: "200,000",
    ttl: "1시간",
    since: "1분 35초",
    model: "opus-5-5",
    advisor: "—",
    cause: "effort xhigh→high",
    project: "my-project",
    host: "laptop",
    line: "🔴 1.9% ｜ 📥 4,000 ｜ ✍️ 200,000 ｜ ⏳ 1시간 ｜ ⏱ 1분 35초 ｜ opus-5-5 ｜ 캐시 깨짐: effort xhigh→high",
  });
  assert.equal(renderTemplate("{status} {unknown} {{hit}}", { status: "{hit}", hit: "1.9%" }), "{hit} {unknown} {1.9%}");
  const settings = settingsWith({ language: "ko", pushFormat: { mode: "template", title: "{statusText} @ {host}", body: "{project}: {cause}", tags: ["warning", "robot"], priority: 4 } });
  assert.deepEqual(pushContent(BROKE, CONTEXT, settings), { title: "캐시 깨짐 @ laptop", message: "my-project: effort xhigh→high", tags: ["warning", "robot"], priority: 4 });
});

test("an empty title uses the default title of the chosen language", () => {
  assert.equal(pushContent(BROKE, CONTEXT, DEFAULTS).title, "Prompt cache broke · my-project");
  assert.equal(pushContent(BROKE, CONTEXT, KO).title, "프롬프트 캐시 깨짐 · my-project");
  assert.equal(pushContent(BROKE, { project: null, host: null }, DEFAULTS).title, "Prompt cache broke · —");
});

test("push sends one JSON publish to the server root with the topic in the body and the token as Bearer", async () => {
  const seen = [];
  const ntfy = http.createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    seen.push({ method: request.method, url: request.url, type: request.headers["content-type"], authorization: request.headers.authorization ?? null, body: JSON.parse(Buffer.concat(chunks).toString("utf8")) });
    const allowed = request.headers.authorization === "Bearer tk_ok";
    response.writeHead(allowed ? 200 : 403, { "content-type": "application/json" });
    response.end(allowed ? "{}" : JSON.stringify({ code: 40301, http: 403, error: "forbidden" }));
  });
  const target = { ntfyServer: await listen(ntfy), ntfyTopic: "t-1" };
  const content = { title: "프롬프트 캐시 깨짐 · 프로젝트", message: "🔴 1.9%", tags: ["warning"], priority: 3 };
  try {
    await sendPush(target, content, "tk_ok");
    await assert.rejects(sendPush(target, content, null), /HTTP 403 \(forbidden\)/);
    assert.deepEqual(seen[0], { method: "POST", url: "/", type: "application/json", authorization: "Bearer tk_ok", body: { topic: "t-1", ...content } });
    assert.equal(seen[1].authorization, null);
  } finally {
    ntfy.close();
  }
});
