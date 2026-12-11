import { translator } from "./i18n.mjs";
import { causeText, durationText, lineFormat, renderChips, responseLine, shortModel } from "./lines.mjs";
import { STATUS_MARKS } from "./marks.mjs";
import { renderTemplate } from "./template.mjs";

const MISSING = "—";

export function placeholderValues(stats, context, settings) {
  const { t, tokens } = lineFormat(settings);
  return {
    status: STATUS_MARKS[stats.status],
    statusText: t(`status.${stats.status}`),
    hit: `${stats.hit}%`,
    read: tokens.format(stats.read),
    write: tokens.format(stats.write),
    ttl: stats.ttl === null ? MISSING : durationText(stats.ttl, t),
    since: stats.since === null ? MISSING : durationText(stats.since, t),
    model: shortModel(stats.model),
    advisor: stats.advisor ? t("line.advisor") : MISSING,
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
