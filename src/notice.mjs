import { countResponse } from "./counts.mjs";
import { appendLog, ensureDevice, errorText } from "./data.mjs";
import { appendHistory, historyEntry } from "./history.mjs";
import { cacheReuse, turnSummary } from "./judge.mjs";
import { responseLine, summaryLine } from "./lines.mjs";
import { pushContext, sendPush } from "./push.mjs";
import { pushContent } from "./push-content.mjs";
import { readNtfyToken, readSettings } from "./settings.mjs";
import { turnPairs, waitForCompaction, waitForResponse } from "./transcript.mjs";

const showsLine = (stats, settings) => settings.responseLines === "all" || (settings.responseLines === "breaks" && stats.broken);

async function compactionNotice(input, settings) {
  const pair = await waitForCompaction(input.transcript_path, input);
  const stats = pair && cacheReuse(pair, settings);
  return stats && showsLine(stats, settings) ? { systemMessage: responseLine(stats, settings) } : null;
}

export async function runNotice(input, { paths, send = sendPush, hostname, pluginVersion = null } = {}) {
  const settings = readSettings(paths.settings);
  if (!settings.enabled || input.agent_id) return null;
  if (input.hook_event_name === "SessionStart") return compactionNotice(input, settings);
  const finalResponse = input.hook_event_name === "Stop";
  const pair = await waitForResponse(input.transcript_path, input);
  const stats = cacheReuse(pair, settings);
  if (stats) await countResponse(paths.counts, { at: pair.latest.at, broken: stats.broken }).catch((error) => appendLog(paths, `counts: ${errorText(error)}`));
  const lines = [];
  const showResponse = finalResponse ? settings.notifyOnFinalResponse : settings.notifyOnToolResponses;
  if (stats && showResponse && showsLine(stats, settings)) lines.push(responseLine(stats, settings));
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
