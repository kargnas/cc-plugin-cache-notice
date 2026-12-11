import { timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { DEFAULT_LANGUAGE, LANGUAGES, LOCALES, translator } from "../i18n.mjs";
import { readHistory } from "../history.mjs";
import { causeText, CHIP_IDS } from "../lines.mjs";
import { pushContent, pushContext, sendPush } from "../push.mjs";
import { applyPatch, DEFAULT_SETTINGS, readNtfyToken, readSettings, SettingsError, writeNtfyToken, writeSettings } from "../settings.mjs";
import { PLACEHOLDERS } from "../template.mjs";
import { previewLines, SAMPLE_BROKE } from "./samples.mjs";

const BODY_LIMIT = 64 * 1024;
const HISTORY_SHOWN = 50;
const HEADERS = Object.freeze({
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
});
const CONTENT_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
});

const hostName = (host) => String(host ?? "").replace(/:\d+$/, "").toLowerCase();

export function allowedHost(host) {
  const name = hostName(host);
  return name === "127.0.0.1" || name === "localhost" || name.endsWith(".ts.net");
}

export const pageOrigin = (host) => `${hostName(host).endsWith(".ts.net") ? "https" : "http"}://${String(host).toLowerCase()}`;

function keyMatches(given, key) {
  const a = Buffer.from(given);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}

function send(response, status, body, type = "application/json; charset=utf-8") {
  response.writeHead(status, { ...HEADERS, "Content-Type": type });
  response.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > BODY_LIMIT) throw new SettingsError("error.bodyTooLarge");
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new SettingsError("error.bodyNotJson");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw new SettingsError("error.notObject");
  return body;
}

function requestUrl(request) {
  try {
    return new URL(request.url, "http://localhost");
  } catch {
    return null;
  }
}

function decodeSegment(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

function staticFile(webRoot, route) {
  const segments = (route === "" ? "index.html" : route).split("/").map(decodeSegment);
  if (segments.some((segment) => !segment || segment === "." || segment === ".." || /[\\/]/.test(segment))) return null;
  const file = path.join(webRoot, ...segments);
  return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
}

export function createLocalServer({ device, paths, webRoot, status, push = sendPush, hostname }) {
  const tokenState = () => ({ ntfyTokenSet: readNtfyToken(paths.ntfyToken) !== null });
  const api = {
    "GET api/settings": ({ settings, t }) => ({
      settings,
      defaults: DEFAULT_SETTINGS,
      languages: LANGUAGES.map((code) => ({ code, name: translator(code)("language.name") })),
      chips: CHIP_IDS,
      placeholders: PLACEHOLDERS,
      defaultTitle: t("push.defaultTitle"),
      path: paths.settings,
      ...tokenState(),
    }),
    "PATCH api/settings": async ({ request, settings }) => ({ settings: writeSettings(applyPatch(settings, (await readJson(request)).patch), paths.settings) }),
    "PUT api/ntfy-token": async ({ request }) => {
      writeNtfyToken((await readJson(request)).token ?? null, paths.ntfyToken);
      return tokenState();
    },
    "GET api/history": ({ settings }) => ({
      entries: readHistory(paths.history, HISTORY_SHOWN, device.id).map((entry) => ({ ...entry, causeText: causeText(entry.cause, settings.language) })),
      path: paths.history,
    }),
    "GET api/status": () => status(),
    "GET api/preview": ({ settings, t }) => ({
      detailed: previewLines("detailed", settings.language),
      compact: previewLines("compact", settings.language),
      push: pushContent(SAMPLE_BROKE, { ...pushContext(null, hostname), project: t("push.testProject") }, settings),
    }),
    "POST api/test-push": async ({ settings, t }) => {
      if (settings.ntfyTopic === "") throw new SettingsError("error.ntfyTopicRequired");
      const content = pushContent(SAMPLE_BROKE, { ...pushContext(null, hostname), project: t("push.testProject") }, settings);
      try {
        await push(settings, content, readNtfyToken(paths.ntfyToken));
      } catch (error) {
        return [502, { error: t("error.pushFailed", { reason: error.message }) }];
      }
      return { sent: true, url: `${settings.ntfyServer}/${settings.ntfyTopic}` };
    },
  };

  return http.createServer(async (request, response) => {
    const host = request.headers.host;
    if (!allowedHost(host)) return send(response, 403, { error: "host not allowed" });
    const url = requestUrl(request);
    if (!url) return send(response, 400, { error: "bad request" });
    const [, given = "", ...rest] = url.pathname.split("/");
    if (!keyMatches(given, device.urlKey)) return send(response, 404, { error: "not found" });
    if (rest.length === 0) {
      response.writeHead(308, { ...HEADERS, Location: `${url.pathname}/` });
      return response.end();
    }
    const reading = request.method === "GET" || request.method === "HEAD";
    if (!reading && String(request.headers.origin ?? "").toLowerCase() !== pageOrigin(host)) return send(response, 403, { error: "origin not allowed" });
    const route = rest.join("/");
    let language = DEFAULT_LANGUAGE;
    try {
      if (!route.startsWith("api/")) {
        const locale = /^locales\/(.+)\.json$/.exec(route)?.[1];
        if (!reading) return send(response, 405, { error: "method not allowed" });
        if (locale !== undefined) return LANGUAGES.includes(locale) ? send(response, 200, LOCALES[locale]) : send(response, 404, { error: "not found" });
        const file = staticFile(webRoot, route);
        if (!file) return send(response, 404, { error: "not found" });
        return send(response, 200, fs.readFileSync(file), CONTENT_TYPES[path.extname(file)] ?? "application/octet-stream");
      }
      const handler = api[`${request.method} ${route}`];
      if (!handler) return send(response, 404, { error: "not found" });
      const settings = readSettings(paths.settings);
      language = settings.language;
      const result = await handler({ request, settings, t: translator(language) });
      return Array.isArray(result) ? send(response, ...result) : send(response, 200, result);
    } catch (error) {
      if (!(error instanceof SettingsError)) return send(response, 500, { error: error.message });
      const body = { error: translator(language)(error.code, error.params) };
      return error.unknownKeys ? send(response, 422, { ...body, unknownKeys: error.unknownKeys }) : send(response, 400, body);
    }
  });
}
