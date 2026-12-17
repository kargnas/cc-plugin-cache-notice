import { countResponse } from "./counts.mjs";
import { appendLog, ensureDevice, errorText } from "./data.mjs";
import { appendHistory, historyEntry } from "./history.mjs";
import { cacheReuse, turnSummary } from "./judge.mjs";
import { responseLine, summaryLine } from "./lines.mjs";
import { pushContext, sendPush } from "./push.mjs";
import { pushContent } from "./push-content.mjs";
import { readSessionOverrides, touchSession } from "./sessions.mjs";
import { applySessionOverrides, readNtfyToken, readSettings } from "./settings.mjs";
import { turnPairs, waitForCompaction, waitForResponse } from "./transcript.mjs";

const showsLine = (stats, settings) => settings.responseLines === "all" || (settings.responseLines === "breaks" && stats.broken);

function recordSession(paths, info) {
  try {
    touchSession(paths.sessions, info);
  } catch (error) {
    appendLog(paths, `sessions: ${errorText(error)}`);
  }
}

async function compactionNotice(input, settings, effective, paths) {
  const pair = await waitForCompaction(input.transcript_path, input);
  if (pair) recordSession(paths, { sessionId: input.session_id, cwd: input.cwd, gitBranch: pair.previous?.branch ?? null, model: pair.latest.model, at: pair.latest.at });
  const stats = pair && cacheReuse(pair, settings);
  return stats && showsLine(stats, effective) ? { systemMessage: responseLine(stats, settings) } : null;
}

export async function runNotice(input, { paths, send = sendPush, hostname, pluginVersion = null } = {}) {
  const settings = readSettings(paths.settings);
  if (!settings.enabled || input.agent_id) return null;
  const effective = applySessionOverrides(settings, readSessionOverrides(paths.sessions, input.session_id));
  if (input.hook_event_name === "SessionStart") return compactionNotice(input, settings, effective, paths);
  const finalResponse = input.hook_event_name === "Stop";
  const pair = await waitForResponse(input.transcript_path, input);
  recordSession(paths, { sessionId: input.session_id, cwd: input.cwd, gitBranch: pair.latest?.branch ?? null, model: pair.latest?.synthetic ? null : pair.latest?.model ?? null, at: pair.latest?.at });
  const stats = cacheReuse(pair, settings);
  if (stats) await countResponse(paths.counts, { at: pair.latest.at, broken: stats.broken }).catch((error) => appendLog(paths, `counts: ${errorText(error)}`));
  const lines = [];
  const showResponse = finalResponse ? effective.notifyOnFinalResponse : effective.notifyOnToolResponses;
  if (stats && showResponse && showsLine(stats, effective)) lines.push(responseLine(stats, settings));
  if ((settings.turnSummary === "every" || (finalResponse && settings.turnSummary === "end")) && input.prompt_id) {
    const summary = turnSummary(turnPairs(input.transcript_path, input.prompt_id), settings);
    if (summary) lines.push(summaryLine(summary, settings, { running: !finalResponse }));
  }
  if (stats?.broken) {
    let push = "off";
    if (settings.pushNotification === "all" || (settings.pushNotification === "final" && finalResponse)) {
      const content = pushContent(stats, pushContext(input.cwd, hostname), settings);
      push = await send(settings, content, readNtfyToken(paths.ntfyToken)).then(() => "sent", (error) => `failed: ${error.message}`);
    }
    if (settings.history) {
      const device = ensureDevice(paths).id;
      appendHistory(paths.history, historyEntry({ pair, stats, input, device, push, pluginVersion }), device);
    }
  }
  return lines.length ? { systemMessage: lines.join("\n") } : null;
}
