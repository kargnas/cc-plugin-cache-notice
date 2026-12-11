import { causeEntry } from "./causes.mjs";
import { translator } from "./i18n.mjs";
import { STATUS_MARKS, TURN_MARKS } from "./marks.mjs";

const SEPARATOR = " ｜ ";
export const CHIP_IDS = Object.freeze(["status", "hit", "read", "write", "ttl", "since", "model", "advisor", "cause", "project", "host"]);
export const CHAT_CHIPS = Object.freeze({
  detailed: Object.freeze(["status", "hit", "read", "write", "ttl", "since", "model", "advisor", "cause"]),
  compact: Object.freeze(["status", "hit", "write", "advisor", "cause"]),
});

const count = new Intl.NumberFormat("en-US");
const compactCount = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const DURATION_UNITS = [["d", 86_400], ["h", 3_600], ["m", 60], ["s", 1]];

export function durationText(ms, t) {
  const seconds = Math.floor(ms / 1000);
  const largest = DURATION_UNITS.findIndex(([, size]) => seconds >= size);
  const index = largest === -1 ? DURATION_UNITS.length - 1 : largest;
  const [unit, size] = DURATION_UNITS[index];
  const first = t(`duration.${unit}`, { value: Math.floor(seconds / size) });
  const next = DURATION_UNITS[index + 1];
  const rest = next ? Math.floor((seconds % size) / next[1]) : 0;
  return rest ? t("duration.pair", { first, second: t(`duration.${next[0]}`, { value: rest }) }) : first;
}

export const shortModel = (model) => model.replace(/^anthropic\//i, "").replace(/(^|[/-])claude-/gi, "$1");

export function causeText(cause, language) {
  const t = translator(language);
  const params = causeEntry(cause.kind).params(cause, { duration: (ms) => durationText(ms, t), model: shortModel });
  return t(`cause.${cause.kind}`, params);
}

export function lineFormat({ format, language }) {
  const detailed = format === "detailed";
  return { detailed, language, t: translator(language), tokens: detailed ? count : compactCount };
}

const CHIPS = {
  status: (stats) => STATUS_MARKS[stats.status],
  hit: (stats) => `${stats.hit}%`,
  read: (stats, context, { tokens }) => `📥 ${tokens.format(stats.read)}`,
  write: (stats, context, { tokens }) => `✍️ ${tokens.format(stats.write)}`,
  ttl: (stats, context, { t }) => (stats.ttl === null ? null : `⏳ ${durationText(stats.ttl, t)}`),
  since: (stats, context, { t }) => (stats.since === null ? null : `⏱ ${durationText(stats.since, t)}`),
  model: (stats) => shortModel(stats.model),
  advisor: (stats, context, { t }) => (stats.advisor ? `🔍 ${t("line.advisor")}` : null),
  cause: (stats, context, { detailed, language, t }) => {
    if (!stats.cause) return null;
    const cause = causeText(stats.cause, language);
    return detailed ? t(`line.${stats.status}`, { cause }) : cause;
  },
  project: (stats, context) => context.project ?? null,
  host: (stats, context) => context.host ?? null,
};

export function renderChips(ids, stats, context, settings) {
  const format = lineFormat(settings);
  const segments = [];
  let previous = null;
  for (const id of ids) {
    const text = CHIPS[id](stats, context, format);
    if (text === null) continue;
    if (id === "hit" && previous === "status") segments[segments.length - 1] += ` ${text}`;
    else segments.push(text);
    previous = id;
  }
  return segments.join(SEPARATOR);
}

export const responseLine = (stats, settings) => renderChips(CHAT_CHIPS[settings.format], stats, {}, settings);

export function summaryLine(summary, settings, { running = false } = {}) {
  const { detailed, t, tokens } = lineFormat(settings);
  const chips = [`${TURN_MARKS[running ? "running" : "final"]} ${t("line.responses", { count: summary.responses })}`, `${STATUS_MARKS[summary.status]} ${summary.hit}%`];
  if (detailed) chips.push(`📥 ${tokens.format(summary.read)}`);
  chips.push(`✍️ ${tokens.format(summary.write)}`);
  if (summary.broke) chips.push(`${STATUS_MARKS.broke} ${summary.broke}`);
  if (detailed) chips.push(`⏱ ${durationText(summary.duration, t)}`);
  return chips.join(SEPARATOR);
}
