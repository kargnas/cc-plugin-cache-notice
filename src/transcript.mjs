import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ONE_HOUR_MS } from "./rule.mjs";

const CHUNK_BYTES = 1 << 20;
const RECORD_WAIT_MS = 2_000;
const RECORD_POLL_MS = 25;
const SYNTHETIC_MODEL = "<synthetic>";
const COMPACTION = Object.freeze({ compaction: true });
const CONTINUATION_STOP_REASONS = new Set(["tool_use", "max_tokens", "pause_turn"]);

function parseLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    throw new Error("the transcript has a line that is not valid JSON");
  }
}

const callsAdvisor = (block) => block.type === "advisor_tool_result" || (block.type === "server_tool_use" && block.name === "advisor");

function requestUsage(usage) {
  const requests = Array.isArray(usage.iterations) ? usage.iterations.filter((step) => step?.type === "message") : [];
  return { usage, firstRequest: requests[0] ?? usage, lastRequest: requests.at(-1) ?? usage };
}

function responseFrom(entry) {
  const message = entry.message;
  if (!message?.id || !message.usage) return null;
  const blocks = Array.isArray(message.content) ? message.content : [];
  return {
    id: message.id,
    model: message.model,
    requestedModel: entry.requestedModel ?? null,
    at: Date.parse(entry.timestamp),
    ...requestUsage(message.usage),
    advisor: blocks.some(callsAdvisor),
    blockTypes: new Set(blocks.map((block) => block.type)),
    toolUseIds: new Set(blocks.filter((block) => block.type === "tool_use").map((block) => block.id)),
    stopReasons: new Set(message.stop_reason ? [message.stop_reason] : []),
    synthetic: message.model === SYNTHETIC_MODEL,
    effort: entry.perTurnEffort ?? null,
    branch: typeof entry.gitBranch === "string" && entry.gitBranch.trim() ? entry.gitBranch.trim() : null,
  };
}

function mergeLine(response, line) {
  response.advisor ||= line.advisor;
  response.branch ??= line.branch;
  for (const type of line.blockTypes) response.blockTypes.add(type);
  for (const id of line.toolUseIds) response.toolUseIds.add(id);
  for (const reason of line.stopReasons) response.stopReasons.add(reason);
}

function timelineItem(line, { users }) {
  if (!line.includes('"assistant"') && !line.includes('"compact_boundary"') && !(users && line.includes('"promptId"'))) return null;
  const entry = parseLine(line);
  if (entry.isSidechain) return null;
  if (entry.type === "system" && entry.subtype === "compact_boundary") return COMPACTION;
  if (entry.type === "user") return users && entry.promptId ? { promptId: entry.promptId, meta: entry.isMeta === true, at: Date.parse(entry.timestamp) } : null;
  return entry.type === "assistant" ? responseFrom(entry) : null;
}

const isUser = (item) => item.promptId !== undefined;
const isResponse = (item) => item.id !== undefined;

function readLinesBackward(transcriptPath, visit) {
  const fd = fs.openSync(transcriptPath, "r");
  try {
    let position = fs.fstatSync(fd).size;
    let carry = Buffer.alloc(0);
    let unfinishedTail = true;
    while (position > 0) {
      const size = Math.min(CHUNK_BYTES, position);
      position -= size;
      const chunk = Buffer.alloc(size);
      fs.readSync(fd, chunk, 0, size, position);
      const data = Buffer.concat([chunk, carry]);
      let end = data.length;
      let newline = data.lastIndexOf(10, end - 1);
      while (newline !== -1 || position === 0) {
        const line = data.subarray(newline + 1, end).toString("utf8");
        const complete = !unfinishedTail;
        unfinishedTail = false;
        if (complete && line.trim() && visit(line)) return;
        if (newline === -1) break;
        end = newline;
        newline = data.lastIndexOf(10, end - 1);
      }
      carry = data.subarray(0, end);
    }
  } finally {
    fs.closeSync(fd);
  }
}

function pairAt(timeline, index) {
  const latest = timeline[index];
  let previous = null;
  let sameModel = null;
  let compacted = false;
  for (let earlier = index - 1; earlier >= 0; earlier -= 1) {
    const item = timeline[earlier];
    if (!isResponse(item)) {
      if (previous === null && item === COMPACTION) compacted = true;
      continue;
    }
    previous ??= item;
    if (latest.at - item.at > ONE_HOUR_MS) break;
    if (item.model === latest.model) {
      sameModel = item;
      break;
    }
  }
  return { latest, previous, sameModel, compacted };
}

const digest = (value) => createHash("sha256").update(JSON.stringify(value ?? null)).digest("hex");

// Claude Code puts a billing header in system block 0, so only later blocks show an edited system prompt.
const shapeSummary = (shape) => ({ system: digest(shape?.system?.slice(1)), tools: new Set((shape?.tools ?? []).map((tool) => tool.name)) });

const requestSummary = (entry) => ({ id: entry.id, shapeHash: entry.shapeHash, settings: digest(entry.params), base: entry.base ?? null, keep: entry.keep ?? 0, tail: entry.tail ?? [] });

const blockCount = (request) => (request.base === null ? 0 : request.keep) + request.tail.length;

function blockList(id, requests) {
  const chain = [];
  let request = requests.get(id);
  while (request) {
    chain.push(request);
    if (request.base === null) return chain.reduceRight((blocks, step) => [...blocks.slice(0, step.keep), ...step.tail], []);
    request = requests.get(request.base);
  }
  return null;
}

function keptMessages(before, now, requests) {
  if (now.base === before.id) return now.keep === blockCount(before);
  const earlier = blockList(before.id, requests);
  const later = blockList(now.id, requests);
  return earlier && later ? earlier.every((hash, index) => later[index] === hash) : null;
}

function toolsChanged(before, now) {
  const added = [...now.tools].filter((name) => !before.tools.has(name));
  const removed = [...before.tools].filter((name) => !now.tools.has(name));
  return added.length || removed.length ? { added, removed } : null;
}

function requestChange(transcriptPath, latestId, previousId) {
  const requests = new Map();
  const shapes = new Map();
  const requestOf = new Map();
  const waiting = new Set();
  const pairOf = () => [requests.get(requestOf.get(previousId)), requests.get(requestOf.get(latestId))];
  const complete = () => {
    const [before, now] = pairOf();
    if (!before || !now) return false;
    if (before.shapeHash !== now.shapeHash && !(shapes.has(before.shapeHash) && shapes.has(now.shapeHash))) return false;
    return now.base === before.id || keptMessages(before, now, requests) !== null;
  };
  readLinesBackward(transcriptPath, (line) => {
    if (line.includes('"api-request-shape"')) {
      const entry = parseLine(line);
      if (entry.type !== "api-request-shape" || shapes.has(entry.shapeHash)) return false;
      shapes.set(entry.shapeHash, shapeSummary(entry.shape));
      return complete();
    }
    if (line.includes('"api-request"')) {
      const entry = parseLine(line);
      if (entry.type !== "api-request") return false;
      requests.set(entry.id, requestSummary(entry));
      for (const id of waiting) requestOf.set(id, entry.id);
      waiting.clear();
      return complete();
    }
    for (const id of [latestId, previousId]) {
      if (requestOf.has(id) || !line.includes(id)) continue;
      const entry = parseLine(line);
      if (entry.type === "assistant" && !entry.isSidechain && entry.message?.id === id) waiting.add(id);
    }
    return false;
  });
  const [before, now] = pairOf();
  if (!before || !now) return null;
  const sameShape = before.shapeHash === now.shapeHash;
  const earlierShape = shapes.get(before.shapeHash);
  const laterShape = shapes.get(now.shapeHash);
  const shapesKnown = !sameShape && earlierShape && laterShape;
  return {
    sameShape,
    system: shapesKnown ? earlierShape.system !== laterShape.system : false,
    tools: shapesKnown ? toolsChanged(earlierShape, laterShape) : null,
    sameSettings: before.settings === now.settings,
    keptMessages: keptMessages(before, now, requests),
  };
}

export function withRequestChange(transcriptPath, pair) {
  let change = null;
  const request = () => (change ??= { value: pair.previous ? requestChange(transcriptPath, pair.latest.id, pair.previous.id) : null }).value;
  return { ...pair, request };
}

export function latestResponsePair(transcriptPath, { promptId = null } = {}) {
  const items = [];
  const seen = new Set();
  const usersAfter = [];
  let turnPromptId = null;
  let turnKnown = promptId === null;
  let pairDone = false;
  readLinesBackward(transcriptPath, (line) => {
    const latest = items[0];
    const item = timelineItem(line, { users: !turnKnown });
    if (!item) return false;
    if (isUser(item)) {
      if (!latest) usersAfter.push(item);
      else {
        turnPromptId = item.promptId;
        turnKnown = true;
      }
      return pairDone && turnKnown;
    }
    if (!isResponse(item)) {
      if (latest) items.push(item);
      return false;
    }
    if (!latest) {
      items.push(item);
      seen.add(item.id);
      pairDone = item.synthetic;
      return pairDone && turnKnown;
    }
    if (item.id === latest.id) {
      mergeLine(latest, item);
      return false;
    }
    if (item.synthetic || seen.has(item.id)) return false;
    seen.add(item.id);
    items.push(item);
    pairDone ||= item.model === latest.model || latest.at - item.at > ONE_HOUR_MS;
    return pairDone && turnKnown;
  });
  if (items.length === 0) return { latest: null, previous: null, sameModel: null, compacted: false, usersAfter, turnPromptId };
  const timeline = items.reverse();
  return { ...pairAt(timeline, timeline.length - 1), usersAfter, turnPromptId };
}

export function turnPairs(transcriptPath, promptId) {
  const items = [];
  const seen = new Set();
  let turnSize = 0;
  let startedAt = null;
  let missing = null;
  let first = null;
  const foundAll = (response) => {
    missing.delete(response.model);
    return missing.size === 0 || first.at - response.at > ONE_HOUR_MS;
  };
  readLinesBackward(transcriptPath, (line) => {
    const item = timelineItem(line, { users: missing === null });
    if (!item) return false;
    if (isUser(item)) {
      if (item.promptId === promptId) {
        turnSize = items.length;
        startedAt = startedAt === null ? item.at : Math.min(startedAt, item.at);
        return false;
      }
      const turn = items.slice(0, turnSize).filter(isResponse);
      if (turn.length === 0) return true;
      first = turn.at(-1);
      missing = new Set(turn.map((response) => response.model));
      return items.slice(turnSize).filter(isResponse).some(foundAll);
    }
    if (isResponse(item)) {
      if (item.synthetic || seen.has(item.id)) return false;
      seen.add(item.id);
    }
    items.push(item);
    return missing !== null && isResponse(item) && foundAll(item);
  });
  const timeline = items.reverse();
  const pairs = [];
  for (let index = timeline.length - turnSize; index < timeline.length; index += 1) {
    if (isResponse(timeline[index])) pairs.push(pairAt(timeline, index));
  }
  return { startedAt, pairs };
}

export function hookTarget(input) {
  if (input.hook_event_name === "PostToolBatch") {
    const ids = new Set(input.tool_calls.map((call) => call.tool_use_id));
    return { promptId: null, matches: ({ latest }) => [...latest.toolUseIds].some((id) => ids.has(id)) };
  }
  if (input.hook_event_name !== "Stop") throw new Error(`cache notices do not run on ${input.hook_event_name}`);
  const promptId = input.prompt_id;
  if (!promptId) throw new Error("the Stop hook input has no prompt_id");
  const hookFeedbackCounts = input.stop_hook_active === true;
  return {
    promptId,
    matches: ({ latest, usersAfter, turnPromptId }) =>
      turnPromptId === promptId &&
      latest.blockTypes.has("text") &&
      !latest.blockTypes.has("tool_use") &&
      ![...latest.stopReasons].some((reason) => CONTINUATION_STOP_REASONS.has(reason)) &&
      !usersAfter.some((user) => user.promptId === promptId && (hookFeedbackCounts || !user.meta)),
  };
}

async function pollRecord(find, waitMs, missing) {
  const deadline = Date.now() + waitMs;
  for (;;) {
    const found = find();
    if (found !== undefined) return found;
    if (Date.now() >= deadline) throw new Error(`${missing} after ${waitMs} ms`);
    await new Promise((resolve) => setTimeout(resolve, RECORD_POLL_MS));
  }
}

export async function waitForResponse(transcriptPath, input, { waitMs = RECORD_WAIT_MS } = {}) {
  const target = hookTarget(input);
  return pollRecord(
    () => {
      const found = latestResponsePair(transcriptPath, { promptId: target.promptId });
      return found.latest && target.matches(found) ? withRequestChange(transcriptPath, found) : undefined;
    },
    waitMs,
    `the response this ${input.hook_event_name} hook ran for was not in the transcript`,
  );
}

const modelCallsPath = (transcriptPath) => path.join(path.dirname(transcriptPath), path.basename(transcriptPath, ".jsonl"), "subagents", "model-calls", "calls.jsonl.record");

const isCompactionCall = (entry) => entry.type === "attachment" && entry.attachment?.type === "model_call" && entry.attachment.source === "compact";

function lastCompaction(recordPath, promptId) {
  if (!fs.existsSync(recordPath)) return null;
  let response = null;
  let prompt = null;
  let request = null;
  let running = false;
  readLinesBackward(recordPath, (line) => {
    if (!response) {
      if (!line.includes('"model_call"')) return false;
      const entry = parseLine(line);
      if (!isCompactionCall(entry)) return false;
      if (entry.attachment.came) response = entry;
      else running = true;
      return running;
    }
    const wanted = prompt ? prompt.parentUuid : response.parentUuid;
    if (!line.includes(wanted)) return false;
    const entry = parseLine(line);
    if (entry.uuid !== wanted) return false;
    if (entry.attachment?.sent) request = entry;
    else prompt = entry;
    return request !== null || prompt.promptId !== promptId;
  });
  if (running || (prompt && prompt.promptId !== promptId)) return undefined;
  if (!response) return null;
  if (!request?.attachment?.sent || !response.attachment.came.usage) throw new Error("the model call record has a compaction response without its request or usage");
  const sent = request.attachment.sent;
  return { model: sent.model, effort: sent.output_config?.effort ?? null, at: Date.parse(request.timestamp), ...requestUsage(response.attachment.came.usage), advisor: false, synthetic: false };
}

function compactionPair(transcriptPath, call) {
  const earlier = [];
  const seen = new Set();
  readLinesBackward(transcriptPath, (line) => {
    const item = timelineItem(line, { users: false });
    if (!item || !isResponse(item) || item.synthetic || item.at > call.at || seen.has(item.id)) return false;
    seen.add(item.id);
    earlier.push(item);
    return item.requestedModel === call.model || call.at - item.at > ONE_HOUR_MS;
  });
  const sameModel = earlier.find((item) => item.requestedModel === call.model);
  const timeline = [...earlier.reverse(), { ...call, model: sameModel?.model ?? call.model }];
  return { ...pairAt(timeline, timeline.length - 1), request: () => null };
}

export async function waitForCompaction(transcriptPath, input, { waitMs = RECORD_WAIT_MS } = {}) {
  if (input.source !== "compact") throw new Error(`cache notices do not run on SessionStart with source ${input.source}`);
  if (!input.prompt_id) throw new Error("the SessionStart hook input has no prompt_id");
  const record = modelCallsPath(transcriptPath);
  const call = await pollRecord(() => lastCompaction(record, input.prompt_id), waitMs, "the compaction request of this prompt was not in the model call record");
  return call && compactionPair(transcriptPath, call);
}
