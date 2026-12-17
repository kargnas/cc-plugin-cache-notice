import fs from "node:fs";
import path from "node:path";
import { writeFileAtomic } from "./files.mjs";
import { normalizeSessionOverrides, patchSessionOverrides, SettingsError } from "./settings.mjs";

export const SESSION_VERSION = 1;
export const PLAIN_TTL_MS = 7 * 86_400_000;
export const OVERRIDDEN_TTL_MS = 30 * 86_400_000;
export const MAX_SESSIONS = 200;

const SESSION_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const META_SUFFIX = ".meta.json";
const OVERRIDES_SUFFIX = ".overrides.json";

export const isSessionId = (value) => typeof value === "string" && SESSION_ID.test(value) && !value.includes("..");

const metaPath = (dir, id) => path.join(dir, `${id}${META_SUFFIX}`);
const overridesPath = (dir, id) => path.join(dir, `${id}${OVERRIDES_SUFFIX}`);

const cleanText = (value) => (typeof value === "string" && value.trim() ? value.trim() : null);

const validIso = (value) => (typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null);

function readMeta(file) {
  try {
    if (!fs.existsSync(file)) return null;
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readOverridesFile(file) {
  if (!fs.existsSync(file)) return { updatedAt: null, overrides: {} };
  const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new SettingsError("error.notObject");
  const raw = parsed.overrides === undefined ? {} : parsed.overrides;
  return { updatedAt: validIso(parsed.updatedAt), overrides: normalizeSessionOverrides(raw) };
}

function safeReadOverridesFile(file) {
  try {
    return readOverridesFile(file);
  } catch {
    return { updatedAt: null, overrides: {} };
  }
}

export function readSessionOverrides(dir, sessionId) {
  if (!isSessionId(sessionId)) return {};
  return readOverridesFile(overridesPath(dir, sessionId)).overrides;
}

export function writeSessionOverrides(dir, sessionId, patch, { now = Date.now } = {}) {
  if (!isSessionId(sessionId)) throw new SettingsError("error.sessionId");
  const file = overridesPath(dir, sessionId);
  const current = readOverridesFile(file).overrides;
  const next = patchSessionOverrides(current, patch);
  if (Object.keys(next).length === 0) {
    fs.rmSync(file, { force: true });
    return {};
  }
  const payload = { v: SESSION_VERSION, updatedAt: new Date(now()).toISOString(), overrides: next };
  writeFileAtomic(file, `${JSON.stringify(payload, null, 2)}\n`);
  return next;
}

export function touchSession(dir, { sessionId, cwd = null, gitBranch = null, model = null, at } = {}, { now = Date.now } = {}) {
  if (!isSessionId(sessionId)) return null;
  const file = metaPath(dir, sessionId);
  const existing = readMeta(file);
  const seenMs = Number.isFinite(at) ? at : now();
  const seenIso = new Date(seenMs).toISOString();
  const prevFirst = validIso(existing?.firstSeenAt);
  const prevLast = validIso(existing?.lastSeenAt);
  const firstSeenAt = prevFirst && Date.parse(prevFirst) <= seenMs ? prevFirst : seenIso;
  const lastSeenAt = prevLast && Date.parse(prevLast) >= seenMs ? prevLast : seenIso;
  const cleanCwd = cleanText(cwd);
  const project = (cleanCwd ? path.basename(cleanCwd) : null) ?? cleanText(existing?.project) ?? null;
  const branch = cleanText(gitBranch) ?? cleanText(existing?.gitBranch) ?? null;
  const cleanModel = cleanText(model);
  const modelName = (cleanModel && cleanModel !== "<synthetic>" ? cleanModel : null) ?? cleanText(existing?.model) ?? null;
  const meta = { v: SESSION_VERSION, sessionId, project, gitBranch: branch, model: modelName, firstSeenAt, lastSeenAt };
  writeFileAtomic(file, `${JSON.stringify(meta, null, 2)}\n`);
  return meta;
}

function buildSession(id, meta, overridesRecord) {
  const updatedAt = overridesRecord.updatedAt;
  const firstSeenAt = validIso(meta?.firstSeenAt) ?? updatedAt ?? null;
  const lastSeenAt = validIso(meta?.lastSeenAt) ?? updatedAt ?? null;
  return {
    id,
    project: cleanText(meta?.project) ?? null,
    gitBranch: cleanText(meta?.gitBranch) ?? null,
    model: cleanText(meta?.model) ?? null,
    firstSeenAt,
    lastSeenAt,
    updatedAt,
    overrides: overridesRecord.overrides,
  };
}

export function readSession(dir, sessionId) {
  if (!isSessionId(sessionId)) throw new SettingsError("error.sessionId");
  return buildSession(sessionId, readMeta(metaPath(dir, sessionId)), readOverridesFile(overridesPath(dir, sessionId)));
}

function sessionIdsIn(dir) {
  if (!fs.existsSync(dir)) return [];
  const ids = new Set();
  for (const name of fs.readdirSync(dir)) {
    const stem = name.endsWith(META_SUFFIX) ? name.slice(0, -META_SUFFIX.length) : name.endsWith(OVERRIDES_SUFFIX) ? name.slice(0, -OVERRIDES_SUFFIX.length) : null;
    if (stem && isSessionId(stem)) ids.add(stem);
  }
  return [...ids];
}

function fileMtime(file) {
  try {
    return fs.statSync(file).mtimeMs;
  } catch {
    return 0;
  }
}

function activityMsOf(dir, id, meta, overridesRecord) {
  const fromMeta = validIso(meta?.lastSeenAt) ? Date.parse(meta.lastSeenAt) : 0;
  const fromOverrides = overridesRecord.updatedAt ? Date.parse(overridesRecord.updatedAt) : 0;
  const recorded = Math.max(fromMeta, fromOverrides);
  return recorded > 0 ? recorded : Math.max(fileMtime(metaPath(dir, id)), fileMtime(overridesPath(dir, id)));
}

export function pruneSessions(dir, { now = Date.now } = {}) {
  const ids = sessionIdsIn(dir);
  if (!ids.length) return 0;
  const current = now();
  const kept = [];
  let removed = 0;
  const removeFiles = (id) => {
    fs.rmSync(metaPath(dir, id), { force: true });
    fs.rmSync(overridesPath(dir, id), { force: true });
    removed += 1;
  };
  for (const id of ids) {
    const meta = readMeta(metaPath(dir, id));
    const overridesRecord = safeReadOverridesFile(overridesPath(dir, id));
    const hasOverrides = Object.keys(overridesRecord.overrides).length > 0;
    const activity = activityMsOf(dir, id, meta, overridesRecord);
    const ttl = hasOverrides ? OVERRIDDEN_TTL_MS : PLAIN_TTL_MS;
    if (current - activity > ttl) removeFiles(id);
    else kept.push({ id, hasOverrides, activity });
  }
  if (kept.length > MAX_SESSIONS) {
    kept.sort((a, b) => Number(b.hasOverrides) - Number(a.hasOverrides) || b.activity - a.activity || a.id.localeCompare(b.id));
    for (const extra of kept.slice(MAX_SESSIONS)) removeFiles(extra.id);
  }
  return removed;
}

export function sessionDefaults(settings) {
  return {
    enabled: settings.enabled,
    responseLines: settings.responseLines,
    notifyOnToolResponses: settings.notifyOnToolResponses,
    notifyOnFinalResponse: settings.notifyOnFinalResponse,
  };
}

export function listSessions(dir, { now = Date.now, prune = false } = {}) {
  if (prune) pruneSessions(dir, { now });
  const ids = sessionIdsIn(dir);
  const sessions = [];
  for (const id of ids) {
    const meta = readMeta(metaPath(dir, id));
    const overridesRecord = safeReadOverridesFile(overridesPath(dir, id));
    if (!meta && Object.keys(overridesRecord.overrides).length === 0) continue;
    sessions.push(buildSession(id, meta, overridesRecord));
  }
  const sortTime = (session) => Date.parse(session.lastSeenAt ?? "") || 0;
  return sessions.sort((a, b) => sortTime(b) - sortTime(a) || a.id.localeCompare(b.id));
}
