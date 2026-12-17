import fs from "node:fs";
import { CAUSE_KINDS } from "./causes.mjs";
import { writeFileAtomic } from "./files.mjs";
import { DEFAULT_LANGUAGE, LANGUAGES, translator } from "./i18n.mjs";
import { CHAT_CHIPS, CHIP_IDS } from "./lines.mjs";
import { CACHE_REUSE_RULE } from "./rule.mjs";
import { unknownPlaceholders } from "./template.mjs";

export const FORMATS = Object.freeze(["detailed", "compact"]);
export const PUSH_NOTIFICATIONS = Object.freeze(["off", "final", "all"]);
export const RESPONSE_LINES = Object.freeze(["breaks", "all", "off"]);
export const TURN_SUMMARIES = Object.freeze(["off", "end", "every"]);
export const PUSH_MODES = Object.freeze(["chips", "template"]);
const NTFY_TOPIC = /^[A-Za-z0-9_-]{1,64}$/;
const NTFY_TAG = /^[^,\s]{1,64}$/;
const MAX_TOKENS = 100_000_000;
const TITLE_MAX = 250;
const BODY_MAX = 2_000;

const deepFreeze = (value) => {
  if (typeof value === "object" && value !== null) for (const child of Object.values(Object.freeze(value))) deepFreeze(child);
  return value;
};

export const DEFAULT_SETTINGS = deepFreeze({
  enabled: true,
  notifyOnToolResponses: true,
  notifyOnFinalResponse: true,
  responseLines: "breaks",
  turnSummary: "off",
  breakBelowPercent: CACHE_REUSE_RULE.minReusePercent,
  minReusableTokens: CACHE_REUSE_RULE.minReusableTokens,
  minRewrittenTokens: 0,
  ignoreModels: [],
  excludeCauses: [],
  format: "detailed",
  language: DEFAULT_LANGUAGE,
  pushNotification: "off",
  ntfyServer: "https://ntfy.sh",
  ntfyTopic: "",
  history: true,
  pushFormat: { mode: "chips", chips: [...CHAT_CHIPS.detailed], title: "", body: "{line}", tags: ["warning"], priority: 3 },
  server: { autoStart: true, tailnet: false, lan: false },
  zgap: { url: "https://ai-proxy.zz.gg" },
});

export class SettingsError extends Error {
  constructor(code, params = {}, { unknownKeys = null } = {}) {
    super(translator(DEFAULT_LANGUAGE)(code, params));
    this.name = "SettingsError";
    this.code = code;
    this.params = params;
    this.unknownKeys = unknownKeys;
  }
}

const isPlainObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

function boolean(value, key) {
  if (typeof value !== "boolean") throw new SettingsError("error.boolean", { key });
  return value;
}

const oneOf = (allowed) => (value, key) => {
  if (!allowed.includes(value)) throw new SettingsError("error.oneOf", { key, allowed: allowed.join(", ") });
  return value;
};

const integerIn = (min, max) => (value, key) => {
  if (!Number.isInteger(value) || value < min || value > max) throw new SettingsError("error.integerRange", { key, min, max });
  return value;
};

const template = ({ min, max }) => (value, key) => {
  if (typeof value !== "string") throw new SettingsError("error.text", { key });
  if (value.trim().length < min) throw new SettingsError("error.required", { key });
  if (value.length > max) throw new SettingsError("error.textLength", { key, max });
  const [unknown] = unknownPlaceholders(value);
  if (unknown) throw new SettingsError("error.unknownPlaceholder", { key, name: `{${unknown}}` });
  return value;
};

function chips(value, key) {
  if (!Array.isArray(value)) throw new SettingsError("error.chips", { key, allowed: CHIP_IDS.join(", ") });
  const unknown = value.find((id) => !CHIP_IDS.includes(id));
  if (unknown !== undefined) throw new SettingsError("error.unknownChip", { key, name: String(unknown) });
  if (value.length === 0 || new Set(value).size !== value.length) throw new SettingsError("error.chips", { key, allowed: CHIP_IDS.join(", ") });
  return [...value];
}

function tags(value, key) {
  if (!Array.isArray(value) || value.length > 10 || !value.every((tag) => typeof tag === "string" && NTFY_TAG.test(tag))) {
    throw new SettingsError("error.tags", { key });
  }
  return [...value];
}

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);

function gatewayUrl(value, key) {
  let url = null;
  try {
    url = typeof value === "string" ? new URL(value.trim()) : null;
  } catch {
    url = null;
  }
  const secure = url?.protocol === "https:" || (url?.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname));
  if (!url || !secure || url.username || url.password || url.search || url.hash) throw new SettingsError("zgap.error.url", { key });
  return url.href.replace(/\/+$/, "");
}

const group = (validators) => (value, key) => {
  if (!isPlainObject(value)) throw new SettingsError("error.group", { key });
  const unknown = Object.keys(value).filter((name) => !(name in validators)).map((name) => `${key}.${name}`);
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  const defaults = DEFAULT_SETTINGS[key];
  return Object.fromEntries(Object.entries(validators).map(([name, validate]) => [name, validate(value[name] ?? defaults[name], `${key}.${name}`)]));
};

const VALIDATORS = {
  enabled: boolean,
  notifyOnToolResponses: boolean,
  notifyOnFinalResponse: boolean,
  responseLines: oneOf(RESPONSE_LINES),
  turnSummary: oneOf(TURN_SUMMARIES),
  breakBelowPercent: integerIn(1, 100),
  minReusableTokens: integerIn(0, MAX_TOKENS),
  minRewrittenTokens: integerIn(0, MAX_TOKENS),
  ignoreModels: (value, key) => {
    if (!Array.isArray(value) || value.length > 50 || !value.every((item) => typeof item === "string" && item.length <= 200)) {
      throw new SettingsError("error.ignoreModels", { key });
    }
    return [...new Set(value.map((item) => item.trim()).filter(Boolean))];
  },
  excludeCauses: (value, key) => {
    if (!Array.isArray(value) || !value.every((kind) => CAUSE_KINDS.includes(kind))) throw new SettingsError("error.causes", { key, allowed: CAUSE_KINDS.join(", ") });
    return CAUSE_KINDS.filter((kind) => value.includes(kind));
  },
  format: oneOf(FORMATS),
  language: oneOf(LANGUAGES),
  pushNotification: oneOf(PUSH_NOTIFICATIONS),
  ntfyServer: (value, key) => {
    let url = null;
    try {
      url = typeof value === "string" ? new URL(value.trim()) : null;
    } catch {
      url = null;
    }
    if (!url || !["http:", "https:"].includes(url.protocol) || url.search || url.hash) throw new SettingsError("error.httpUrl", { key });
    return url.href.replace(/\/+$/, "");
  },
  ntfyTopic: (value, key) => {
    if (typeof value !== "string" || (value.trim() !== "" && !NTFY_TOPIC.test(value.trim()))) throw new SettingsError("error.ntfyTopic", { key });
    return value.trim();
  },
  history: boolean,
  pushFormat: group({
    mode: oneOf(PUSH_MODES),
    chips,
    title: template({ min: 0, max: TITLE_MAX }),
    body: template({ min: 1, max: BODY_MAX }),
    tags,
    priority: integerIn(1, 5),
  }),
  server: group({ autoStart: boolean, tailnet: boolean, lan: boolean }),
  zgap: group({ url: gatewayUrl }),
};

export function normalizeSettings(input) {
  if (!isPlainObject(input)) throw new SettingsError("error.notObject");
  const unknown = Object.keys(input).filter((key) => !(key in VALIDATORS));
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  const settings = Object.fromEntries(Object.entries(VALIDATORS).map(([key, validate]) => [key, validate(input[key] ?? DEFAULT_SETTINGS[key], key)]));
  if (settings.pushNotification !== "off" && settings.ntfyTopic === "") throw new SettingsError("error.ntfyTopicRequired");
  return settings;
}

export function applyPatch(current, patch) {
  if (!isPlainObject(patch)) throw new SettingsError("error.notObject");
  const unknown = Object.keys(patch).filter((key) => !(key in VALIDATORS));
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  const merged = Object.entries(patch).map(([key, value]) => [key, isPlainObject(current[key]) && isPlainObject(value) ? { ...current[key], ...value } : value]);
  return normalizeSettings({ ...current, ...Object.fromEntries(merged) });
}

export const SETTINGS_KEYS = Object.freeze(Object.keys(VALIDATORS));
export const SESSION_OVERRIDE_KEYS = Object.freeze(["responseLines", "notifyOnToolResponses", "notifyOnFinalResponse"]);

export function normalizeSessionOverrides(input) {
  if (!isPlainObject(input)) throw new SettingsError("error.notObject");
  const unknown = Object.keys(input).filter((key) => !SESSION_OVERRIDE_KEYS.includes(key));
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  const overrides = {};
  for (const key of SESSION_OVERRIDE_KEYS) {
    if (input[key] !== undefined && input[key] !== null) overrides[key] = VALIDATORS[key](input[key], key);
  }
  return overrides;
}

export function patchSessionOverrides(current, patch) {
  if (!isPlainObject(patch)) throw new SettingsError("error.notObject");
  const unknown = Object.keys(patch).filter((key) => !SESSION_OVERRIDE_KEYS.includes(key));
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  return normalizeSessionOverrides({ ...normalizeSessionOverrides(current), ...patch });
}

export const applySessionOverrides = (settings, overrides) => (overrides && Object.keys(overrides).length ? { ...settings, ...overrides } : settings);

export const saveSettings = (file, patch) => writeSettings(applyPatch(readSettings(file), patch), file);

export function readSettings(file) {
  if (!fs.existsSync(file)) return normalizeSettings({});
  return normalizeSettings(JSON.parse(fs.readFileSync(file, "utf8")));
}

export function writeSettings(settings, file) {
  const normalized = normalizeSettings(settings);
  writeFileAtomic(file, `${JSON.stringify(normalized, null, 2)}\n`);
  return normalized;
}

export function readNtfyToken(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim() || null : null;
}

export function writeNtfyToken(token, file) {
  if (token === null) {
    fs.rmSync(file, { force: true });
    return;
  }
  if (typeof token !== "string" || !/^[\x21-\x7e]{1,200}$/.test(token.trim())) throw new SettingsError("error.ntfyToken");
  writeFileAtomic(file, `${token.trim()}\n`);
}
