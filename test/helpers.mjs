import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dataPaths } from "../src/data.mjs";
import { normalizeSettings } from "../src/settings.mjs";

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const T0 = Date.parse("2026-12-10T09:00:00Z");
export const MINUTE = 60_000;
export const DEFAULTS = normalizeSettings({});
export const settingsWith = (patch) => normalizeSettings(patch);
export const KO = { ...DEFAULTS, language: "ko" };

export const tempDir = (prefix = "cache-notice-") => fs.mkdtempSync(path.join(os.tmpdir(), prefix));
export const tempData = () => dataPaths(path.join(tempDir(), "data"));

export function usage({ read, write, oneHour = true }) {
  return {
    input_tokens: 4,
    cache_read_input_tokens: read,
    cache_creation_input_tokens: write,
    cache_creation: oneHour ? { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: write } : { ephemeral_5m_input_tokens: write, ephemeral_1h_input_tokens: 0 },
  };
}

export function entry(id, at, cache, { model = "claude-opus-5-5", requested = model, content = [{ type: "text", text: "ok" }], sidechain = false, effort, stop, branch } = {}) {
  const stopReason = stop ?? (content.some((block) => block.type === "tool_use") ? "tool_use" : "end_turn");
  return JSON.stringify({ type: "assistant", isSidechain: sidechain, timestamp: new Date(at).toISOString(), perTurnEffort: effort, requestedModel: requested, ...(branch ? { gitBranch: branch } : {}), message: { id, model, usage: usage(cache), content, stop_reason: stopReason } });
}

export const modelCallRecord = (transcriptFile) => path.join(path.dirname(transcriptFile), path.basename(transcriptFile, ".jsonl"), "subagents", "model-calls", "calls.jsonl.record");

export function modelCallLines(key, { source = "compact", promptId, at, model = "claude-opus-5-5", effort = "xhigh", cache = null, answered = true, withPrompt = true, instructions = "Summarize the conversation." }) {
  const call = (uuid, parentUuid, timestamp, details) => JSON.stringify({ parentUuid, isSidechain: true, agentId: "model-calls", type: "attachment", uuid, timestamp: new Date(timestamp).toISOString(), attachment: { type: "model_call", source, ...details } });
  const lines = [call(`sent-${key}`, null, at, { sent: { model, max_tokens: 128_000, output_config: { effort }, turns: [{ role: "user", content: instructions }] } })];
  if (withPrompt) lines.push(JSON.stringify({ parentUuid: `sent-${key}`, isSidechain: true, promptId, agentId: "model-calls", type: "user", isMeta: true, uuid: `prompt-${key}`, timestamp: new Date(at).toISOString(), message: { role: "user", content: instructions } }));
  const parent = withPrompt ? `prompt-${key}` : `sent-${key}`;
  if (!answered) lines.push(call(`came-${key}`, parent, at + 4_000, { came: { requestId: null, isAborted: false, isAnswered: false, stop_reason: null } }));
  else if (cache) lines.push(call(`came-${key}`, parent, at + 90_000, { came: { requestId: null, isAborted: false, isAnswered: true, stop_reason: "end_turn", usage: { ...usage(cache), input_tokens: 2, iterations: [{ type: "message", ...usage(cache), input_tokens: 2 }] } } }));
  return lines;
}

export function appendModelCalls(transcriptFile, lines) {
  const file = modelCallRecord(transcriptFile);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, `${lines.join("\n")}\n`);
}

export function advisorEntries(id, at, requests, { result = { type: "advisor_redacted_result", encrypted_content: "opaque" }, text = "ok", model = "claude-opus-5-5" } = {}) {
  const parts = requests.map((cache) => ({ type: "message", ...usage(cache) }));
  const sum = (key) => parts.reduce((total, part) => total + part[key], 0);
  const advisor = { type: "advisor_message", model: "claude-fable-5-2", input_tokens: 116_345, output_tokens: 8_039, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  const total = { ...usage({ read: sum("cache_read_input_tokens"), write: sum("cache_creation_input_tokens") }), input_tokens: sum("input_tokens"), iterations: [parts[0], advisor, ...parts.slice(1)] };
  const line = (content, stop) => JSON.stringify({ type: "assistant", isSidechain: false, timestamp: new Date(at).toISOString(), message: { id, model, usage: total, content, stop_reason: stop } });
  return [line([{ type: "server_tool_use", id: "srvtoolu_1", name: "advisor", input: {} }], null), line([{ type: "advisor_tool_result", tool_use_id: "srvtoolu_1", content: result }, { type: "text", text }], "end_turn")];
}

export const compaction = (at) => JSON.stringify({ type: "system", subtype: "compact_boundary", isSidechain: false, timestamp: new Date(at).toISOString(), compactMetadata: { trigger: "auto" } });

export const synthetic = (id, at) =>
  JSON.stringify({ type: "assistant", isSidechain: false, timestamp: new Date(at).toISOString(), message: { id, model: "<synthetic>", stop_reason: "stop_sequence", usage: { input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }, content: [{ type: "text", text: "No response requested." }] } });

export function userLine(promptId, at, content = [{ type: "tool_result", tool_use_id: "t" }], { meta = false } = {}) {
  return JSON.stringify({ type: "user", promptId, isMeta: meta || undefined, timestamp: new Date(at).toISOString(), message: { role: "user", content } });
}

export function transcript(lines, { trailingNewline = true } = {}) {
  const file = path.join(tempDir(), "session.jsonl");
  fs.writeFileSync(file, lines.join("\n") + (trailingNewline ? "\n" : ""));
  return file;
}

export async function listen(server) {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${server.address().port}`;
}

export function request(url, { method = "GET", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve({ status: response.statusCode, headers: response.headers, text, json: () => JSON.parse(text) });
      });
    });
    req.on("error", reject);
    if (body !== undefined) req.write(typeof body === "string" ? body : JSON.stringify(body));
    req.end();
  });
}

export function fakeRunner(responder = () => ({ status: 0 })) {
  const calls = [];
  const run = (command, args, options = {}) => {
    calls.push([command, ...args, ...(options.detached ? ["(detached)"] : [])].join(" "));
    return { status: 0, stdout: "", stderr: "", ...responder(command, args, calls) };
  };
  return { run, calls };
}

export const requestShape = (hash, { system = ["billing header", "main prompt"], tools = ["Bash", "Read"], description = "runs a tool" } = {}) =>
  JSON.stringify({ type: "api-request-shape", sessionId: "s", shapeHash: hash, shape: { system: system.map((text) => ({ type: "text", text })), tools: tools.map((name) => ({ name, description, input_schema: { type: "object" } })) } });

export const apiRequest = (id, { shape = "shape-1", base, keep = 0, tail = [], params = { model: "claude-opus-5-5", max_tokens: 64_000 } } = {}) =>
  JSON.stringify({ type: "api-request", sessionId: "s", id, shapeHash: shape, params, ...(base ? { base } : {}), keep, tail });
