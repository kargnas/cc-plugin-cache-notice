import { durationText, shortModel } from "../../src/lines.mjs";

const HOUR_MS = 3_600_000;

export const CAUSE_KINDS = Object.freeze(["expired", "compaction", "tools", "model", "effort", "account", "system", "edited", "first", "unchanged", "unknown"]);
export const WINDOWS = Object.freeze({ "6h": 6 * HOUR_MS, "24h": 24 * HOUR_MS, "2d": 2 * 24 * HOUR_MS, "3d": 3 * 24 * HOUR_MS, "4d": 4 * 24 * HOUR_MS, "5d": 5 * 24 * HOUR_MS, "6d": 6 * 24 * HOUR_MS, "7d": 7 * 24 * HOUR_MS });
export const DEFAULT_WINDOW = "24h";

const GATEWAY_EXPLAINS = new Set(["unknown", "first", "unchanged"]);

const knownKind = (cause) => typeof cause?.kind === "string" && CAUSE_KINDS.includes(cause.kind);

export function hiddenKinds(param) {
  const listed = new Set(typeof param === "string" ? param.split(",") : []);
  return CAUSE_KINDS.filter((kind) => listed.has(kind));
}

export function toggleHidden(hidden, kind) {
  return CAUSE_KINDS.filter((item) => (item === kind ? !hidden.includes(item) : hidden.includes(item))).join(",") || null;
}

export function entryCauses(entry) {
  const local = knownKind(entry.cause) ? entry.cause : { kind: "unknown" };
  const fromGateway = Array.isArray(entry.gateway?.causes) ? entry.gateway.causes.filter(knownKind) : [];
  if (GATEWAY_EXPLAINS.has(local.kind) && fromGateway.length) return fromGateway.map((cause) => ({ ...cause, source: "gateway" }));
  return [{ ...local, source: "local" }];
}

const arrow = (from, to) => (from || to ? `${from ?? "?"} → ${to ?? "?"}` : "");

const names = (list, sign) => (Array.isArray(list) ? list.map((name) => `${sign}${name}`) : []);

function changeText(cause, t) {
  switch (cause.kind) {
    case "expired":
      return Number.isFinite(cause.gapMs) && Number.isFinite(cause.lifetimeMs) ? `${durationText(cause.gapMs, t)} > ${durationText(cause.lifetimeMs, t)}` : "";
    case "tools":
      return [...names(cause.added, "+"), ...names(cause.removed, "−")].join(" ");
    case "model":
      return arrow(cause.from && shortModel(cause.from), cause.to && shortModel(cause.to));
    case "effort":
    case "account":
      return arrow(cause.from, cause.to);
    default:
      return "";
  }
}

export function describeBreak(entry, t) {
  const causes = entryCauses(entry);
  return {
    kind: causes[0].kind,
    source: causes[0].source,
    label: causes.map((cause) => t(`dash.report.cause.${cause.kind}.label`)).join(", "),
    change: causes
      .map((cause) => changeText(cause, t))
      .filter(Boolean)
      .join(" · "),
    causes,
  };
}

const clientText = ({ clientTool, clientVersion }) => (clientVersion ? `${clientTool} ${clientVersion}` : clientTool);

export function versionsText(entry, t) {
  return [
    ...(entry.pluginVersion ? [t("dash.report.list.pluginVersion", { version: entry.pluginVersion })] : []),
    ...(entry.gateway?.clientTool ? [clientText(entry.gateway)] : []),
  ].join(" · ");
}

export function gatewayFacts(gateway, t) {
  if (!gateway) return [];
  const facts = [];
  if (gateway.responseModel) facts.push({ label: t("dash.report.detail.responseModel"), value: shortModel(gateway.responseModel) });
  if (gateway.cacheTtl) facts.push({ label: t("dash.report.detail.cacheTtl"), value: String(gateway.cacheTtl) });
  if (gateway.clientTool) facts.push({ label: t("dash.report.detail.client"), value: clientText(gateway) });
  if (gateway.account) facts.push({ label: t("dash.report.detail.account"), value: gateway.account });
  if (gateway.accountChanged !== null && gateway.accountChanged !== undefined) {
    const value = gateway.accountChanged ? arrow(gateway.prevAccount, gateway.account) || t("dash.common.yes") : t("dash.common.no");
    facts.push({ label: t("dash.report.detail.accountChanged"), value });
  }
  return facts;
}

const GATEWAY_LINES = Object.freeze({
  connected: { tone: "live", action: null },
  off: { tone: "neutral", action: "connect" },
  unreachable: { tone: "warning", action: null },
  error: { tone: "warning", action: "settings" },
});

export function gatewayLine(gateway, t) {
  const mode = gateway?.mode;
  if (typeof mode !== "string" || !Object.hasOwn(GATEWAY_LINES, mode)) return null;
  return { ...GATEWAY_LINES[mode], text: t(`dash.report.gateway.${mode}`, { reason: gateway.reason ?? "" }) };
}

const hourStart = (hour) => Date.parse(`${hour}:00:00Z`);

export function reportTotals({ devices, total }, since, historyBreaks) {
  const uncovered = devices.filter((device) => typeof device.countedFrom !== "string" || hourStart(device.countedFrom) > since).map(({ name, countedFrom }) => ({ name, countedFrom }));
  if (uncovered.length) return { responses: null, breaks: historyBreaks, rate: null, uncovered };
  let responses = 0;
  let breaks = 0;
  for (const bucket of Object.values(total)) {
    responses += bucket.responses;
    breaks += bucket.breaks;
  }
  return { responses, breaks: Math.max(breaks, historyBreaks), rate: responses ? breaks / responses : null, uncovered };
}

export function uncoveredText(device, t, formatTime) {
  if (typeof device.countedFrom === "string") return t("dash.report.countedSince", { name: device.name, time: formatTime(hourStart(device.countedFrom)) });
  return t(device.countedFrom === null ? "dash.report.notCounted" : "dash.report.countsUnknown", { name: device.name });
}

export function causeTable(rows) {
  const groups = new Map();
  for (const row of rows) {
    const group = groups.get(row.kind) ?? { kind: row.kind, count: 0, written: 0, fromGateway: 0 };
    group.count += 1;
    group.written += Number.isFinite(row.entry.write) ? row.entry.write : 0;
    if (row.source === "gateway") group.fromGateway += 1;
    groups.set(row.kind, group);
  }
  return CAUSE_KINDS.filter((kind) => groups.has(kind)).map((kind) => groups.get(kind));
}

export function deviceTable(rows) {
  const groups = new Map();
  for (const row of rows) {
    const group = groups.get(row.entry.device) ?? { device: row.entry.device, name: row.entry.deviceName, count: 0, written: 0 };
    group.count += 1;
    group.written += Number.isFinite(row.entry.write) ? row.entry.write : 0;
    groups.set(row.entry.device, group);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

const written = (row) => (Number.isFinite(row.entry.write) ? row.entry.write : 0);

export function recordedSince(devices) {
  if (devices.some((device) => device.recordedFrom === undefined)) return null;
  const starts = devices.flatMap((device) => (typeof device.recordedFrom === "string" ? [Date.parse(device.recordedFrom)] : []));
  return starts.length ? Math.max(...starts) : null;
}

export function hourGrid(rows, since, until, recorded) {
  const first = new Date(since);
  const days = [];
  for (let day = new Date(first.getFullYear(), first.getMonth(), first.getDate()); day.getTime() < until; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
    const hourAt = (hour) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour).getTime();
    const cells = Array.from({ length: 24 }, (_, hour) => {
      const from = hourAt(hour);
      const to = hourAt(hour + 1);
      if (to <= since || from >= until) return null;
      return { from, to, count: 0, written: 0, whole: from >= since && to <= until, recorded: recorded === null || from >= recorded };
    });
    days.push({ start: day.getTime(), cells, count: 0, written: 0, change: null });
  }
  const dayIndex = new Map(days.map((day, index) => [day.start, index]));
  for (const row of rows) {
    const date = new Date(row.time);
    const cell = days[dayIndex.get(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime())]?.cells[date.getHours()];
    if (!cell) continue;
    cell.count += 1;
    cell.written += written(row);
  }
  let max = 0;
  days.forEach((day, index) => {
    const cells = day.cells.filter(Boolean);
    day.count = cells.reduce((sum, cell) => sum + cell.count, 0);
    day.written = cells.reduce((sum, cell) => sum + cell.written, 0);
    max = Math.max(max, ...cells.map((cell) => cell.written));
    const pairs = day.cells.flatMap((cell, hour) => (cell?.whole && cell.recorded ? [[cell, days[index - 1]?.cells[hour]]] : []));
    const comparable = recorded !== null && pairs.length > 0 && pairs.every(([, before]) => before?.whole && before.recorded);
    const now = pairs.reduce((sum, [cell]) => sum + cell.written, 0);
    const then = comparable ? pairs.reduce((sum, [, before]) => sum + before.written, 0) : 0;
    day.change = then > 0 ? (now - then) / then : null;
  });
  return { days, max };
}

function newerVersion(version, than) {
  const a = version.split(".");
  const b = than.split(".");
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const x = a[index] ?? "0";
    const y = b[index] ?? "0";
    if (x === y) continue;
    return Number.isNaN(Number(x)) || Number.isNaN(Number(y)) ? x > y : Number(x) > Number(y);
  }
  return false;
}

export function versionMarkers(rows, t) {
  const newest = new Map();
  const markers = new Map();
  for (const row of [...rows].sort((a, b) => a.time - b.time)) {
    const { device, deviceName, pluginVersion, gateway } = row.entry;
    const seen = [];
    if (typeof pluginVersion === "string") seen.push(["cache-notice", pluginVersion, t("dash.report.list.pluginVersion", { version: pluginVersion })]);
    if (typeof gateway?.clientTool === "string" && typeof gateway.clientVersion === "string") seen.push([gateway.clientTool, gateway.clientVersion, clientText(gateway)]);
    for (const [source, version, label] of seen) {
      const key = `${device}\n${source}`;
      const before = newest.get(key);
      if (before !== undefined && !newerVersion(version, before)) continue;
      newest.set(key, version);
      if (before === undefined) continue;
      const marker = markers.get(label) ?? { id: label, label, at: row.time, devices: [] };
      if (!marker.devices.includes(deviceName)) marker.devices.push(deviceName);
      markers.set(label, marker);
    }
  }
  return [...markers.values()].sort((a, b) => a.at - b.at);
}

export function versionBadges(lines, charPx, gapPx) {
  const center = (group) => (group.from + group.to) / 2;
  const half = (group) => (group.numbers.join("·").length * charPx) / 2;
  const groups = [];
  for (const { x, number } of [...lines].sort((a, b) => a.x - b.x)) {
    let group = { from: x, to: x, numbers: [number] };
    while (groups.length && center(group) - half(group) - (center(groups.at(-1)) + half(groups.at(-1))) < gapPx) {
      const last = groups.pop();
      group = { from: last.from, to: group.to, numbers: [...last.numbers, ...group.numbers] };
    }
    groups.push(group);
  }
  return groups.map((group) => ({ x: center(group), label: group.numbers.join("·") }));
}

export function periodSteps(rows, from, to, boundaries, recorded) {
  const edges = [from, ...boundaries.filter((at) => at > from && at < to).sort((a, b) => a - b), to];
  let previous = null;
  return edges.slice(0, -1).map((start, index) => {
    const end = edges[index + 1];
    const counted = Math.min(end, recorded === null ? start : Math.max(start, recorded));
    const inside = rows.filter((row) => row.time >= counted && row.time < end);
    const total = inside.reduce((sum, row) => sum + written(row), 0);
    const perHour = end > counted ? total / ((end - counted) / HOUR_MS) : null;
    const change = recorded !== null && perHour !== null && previous?.perHour > 0 ? (perHour - previous.perHour) / previous.perHour : null;
    const step = { from: start, to: end, counted, count: inside.length, written: total, perHour, change };
    if (perHour !== null) previous = step;
    return step;
  });
}
