import os from "node:os";
import path from "node:path";
import { translator } from "./i18n.mjs";
import { causeText, durationText, lineFormat, renderChips, responseLine, shortModel } from "./lines.mjs";
import { STATUS_MARKS } from "./marks.mjs";
import { renderTemplate } from "./template.mjs";

const PUSH_TIMEOUT_MS = 3_000;
const MISSING = "—";

export const pushContext = (cwd, hostname = os.hostname()) => ({ project: cwd ? path.basename(cwd) : null, host: hostname.split(".")[0] || null });

export function placeholderValues(stats, context, settings) {
  const { t, tokens } = lineFormat(settings);
  return {
    status: STATUS_MARKS[stats.status],
    statusText: t(`status.${stats.status}`),
    hit: `${stats.hit}%`,
    read: tokens.format(stats.read),
    write: tokens.format(stats.write),
    since: stats.since === null ? MISSING : durationText(stats.since, t),
    model: shortModel(stats.model),
    cause: stats.cause ? causeText(stats.cause, settings.language) : MISSING,
    project: context.project ?? MISSING,
    host: context.host ?? MISSING,
    line: responseLine(stats, settings),
  };
}

export const titleTemplate = (settings) => settings.pushFormat.title || translator(settings.language)("push.defaultTitle");

export function pushContent(stats, context, settings) {
  const { pushFormat } = settings;
  const values = placeholderValues(stats, context, settings);
  const message = pushFormat.mode === "chips" ? renderChips(pushFormat.chips, stats, context, settings) : renderTemplate(pushFormat.body, values);
  return { title: renderTemplate(titleTemplate(settings), values), message, tags: [...pushFormat.tags], priority: pushFormat.priority };
}

export async function sendPush({ ntfyServer, ntfyTopic }, content, token = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const body = JSON.stringify({ topic: ntfyTopic, ...content });
  const response = await fetch(`${ntfyServer}/`, { method: "POST", headers, body, signal: AbortSignal.timeout(PUSH_TIMEOUT_MS) });
  if (response.ok) return;
  const reason = await response.json().then((error) => error?.error, () => null);
  throw new Error(`ntfy answered HTTP ${response.status}${reason ? ` (${reason})` : ""}`);
}
