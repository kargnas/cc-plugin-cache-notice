import fs from "node:fs";
import { ONE_HOUR_MS } from "./rule.mjs";

const CHUNK_BYTES = 1 << 20;
const RECORD_WAIT_MS = 2_000;
const RECORD_POLL_MS = 25;
const SYNTHETIC_MODEL = "<synthetic>";
const COMPACTION = Object.freeze({ compaction: true });
const CONTINUATION_STOP_REASONS = new Set(["tool_use", "max_tokens", "pause_turn"]);
const TOOL_ATTACHMENTS = Object.freeze({
  deferred_tools_record: (attachment) => ({ added: (attachment.entries ?? []).map((tool) => tool.name), removed: [] }),
  deferred_tools_delta: (attachment) => ({ added: [...(attachment.addedNames ?? []), ...(attachment.readdedNames ?? [])], removed: attachment.removedNames ?? [] }),
});

function parseLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    throw new Error("the transcript has a line that is not valid JSON");
  }
}

const callsAdvisor = (block) => block.type === "advisor_tool_result" || (block.type === "server_tool_use" && block.name === "advisor");

function responseFrom(entry) {
  const message = entry.message;
  if (!message?.id || !message.usage) return null;
  const blocks = Array.isArray(message.content) ? message.content : [];
  const requests = Array.isArray(message.usage.iterations) ? message.usage.iterations.filter((step) => step?.type === "message") : [];
  return {
    id: message.id,
    model: message.model,
    at: Date.parse(entry.timestamp),
    usage: message.usage,
    firstRequest: requests[0] ?? message.usage,
    lastRequest: requests.at(-1) ?? message.usage,
    advisor: blocks.some(callsAdvisor),
    blockTypes: new Set(blocks.map((block) => block.type)),
    toolUseIds: new Set(blocks.filter((block) => block.type === "tool_use").map((block) => block.id)),
    stopReasons: new Set(message.stop_reason ? [message.stop_reason] : []),
    synthetic: message.model === SYNTHETIC_MODEL,
    effort: entry.perTurnEffort ?? null,
  };
}

function toolsChange(attachment) {
  const read = TOOL_ATTACHMENTS[attachment?.type];
  if (!read) return null;
  const { added, removed } = read(attachment);
  const names = { added: added.filter(Boolean), removed: removed.filter(Boolean) };
  return names.added.length || names.removed.length ? { tools: names } : null;
}

const uniqueNames = (names) => [...new Set(names)];

function mergeTools(changes) {
  if (changes.length === 0) return null;
  return { added: uniqueNames(changes.flatMap((change) => change.added)), removed: uniqueNames(changes.flatMap((change) => change.removed)) };
}

function mergeLine(response, line) {
  response.advisor ||= line.advisor;
  for (const type of line.blockTypes) response.blockTypes.add(type);
  for (const id of line.toolUseIds) response.toolUseIds.add(id);
  for (const reason of line.stopReasons) response.stopReasons.add(reason);
}

function timelineItem(line, { users }) {
  if (!line.includes('"assistant"') && !line.includes('"compact_boundary"') && !line.includes('"deferred_tools_') && !(users && line.includes('"promptId"'))) return null;
  const entry = parseLine(line);
  if (entry.isSidechain) return null;
  if (entry.type === "system" && entry.subtype === "compact_boundary") return COMPACTION;
  if (entry.type === "attachment") return toolsChange(entry.attachment);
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
  const toolChanges = [];
  for (let earlier = index - 1; earlier >= 0; earlier -= 1) {
    const item = timeline[earlier];
    if (!isResponse(item)) {
      if (previous !== null) continue;
      if (item === COMPACTION) compacted = true;
      else toolChanges.unshift(item.tools);
      continue;
    }
    previous ??= item;
    if (latest.at - item.at > ONE_HOUR_MS) break;
    if (item.model === latest.model) {
      sameModel = item;
      break;
    }
  }
  return { latest, previous, sameModel, compacted, tools: mergeTools(toolChanges) };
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
  if (items.length === 0) return { latest: null, previous: null, sameModel: null, compacted: false, tools: null, usersAfter, turnPromptId };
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

export async function waitForResponse(transcriptPath, input, { waitMs = RECORD_WAIT_MS } = {}) {
  const target = hookTarget(input);
  const deadline = Date.now() + waitMs;
  for (;;) {
    const found = latestResponsePair(transcriptPath, { promptId: target.promptId });
    if (found.latest && target.matches(found)) return found;
    if (Date.now() >= deadline) throw new Error(`the response this ${input.hook_event_name} hook ran for was not in the transcript after ${waitMs} ms`);
    await new Promise((resolve) => setTimeout(resolve, RECORD_POLL_MS));
  }
}
