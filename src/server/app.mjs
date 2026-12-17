import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { DEFAULT_LANGUAGE, LANGUAGES, translator } from "../i18n.mjs";
import { CHIP_IDS } from "../lines.mjs";
import { sameSecret } from "../peers.mjs";
import { pushContext, sendPush } from "../push.mjs";
import { pushContent } from "../push-content.mjs";
import { listSessions, readSession, writeSessionOverrides } from "../sessions.mjs";
import { DEFAULT_SETTINGS, readNtfyToken, readSettings, saveSettings, SettingsError, writeNtfyToken } from "../settings.mjs";
import { PLACEHOLDERS } from "../template.mjs";
import { GatewayFailure, withReasonText } from "../zgap.mjs";
import { ApiError, decodeSegment, errorReply, HEADERS, readJson, requestUrl, router, send } from "./http.mjs";
import { PEER_PREFIX } from "./peer-api.mjs";
import { SAMPLE_BROKE } from "./samples.mjs";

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

function staticFile(webRoot, route) {
  const segments = (route === "" ? "index.html" : route).split("/").map(decodeSegment);
  if (segments.some((segment) => !segment || segment === "." || segment === ".." || /[\\/]/.test(segment))) return null;
  const file = path.join(webRoot, ...segments);
  return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
}

export function createLocalServer({ device, paths, webRoot, status, push = sendPush, hostname, handlePeer, fleet = {}, zgap, save = (patch) => saveSettings(paths.settings, patch), now = Date.now }) {
  const tokenState = () => ({ ntfyTokenSet: readNtfyToken(paths.ntfyToken) !== null });
  const api = router({
    "GET api/settings": ({ settings, t }) => ({
      settings,
      defaults: DEFAULT_SETTINGS,
      languages: LANGUAGES.map((code) => ({ code, name: translator(code)("language.name") })),
      chips: CHIP_IDS,
      placeholders: PLACEHOLDERS,
      defaultTitle: t("push.defaultTitle"),
      ...tokenState(),
    }),
    "PATCH api/settings": async ({ request, response }) => ({ settings: save((await readJson(request)).patch, response) }),
    "PUT api/ntfy-token": async ({ request }) => {
      writeNtfyToken((await readJson(request)).token ?? null, paths.ntfyToken);
      return tokenState();
    },
    "GET api/status": () => status(),
    "GET api/sessions": ({ settings }) => ({
      sessions: listSessions(paths.sessions, { now, prune: true }),
      defaults: {
        enabled: settings.enabled,
        responseLines: settings.responseLines,
        notifyOnToolResponses: settings.notifyOnToolResponses,
        notifyOnFinalResponse: settings.notifyOnFinalResponse,
      },
    }),
    "PATCH api/sessions/:id": async ({ request, params }) => {
      writeSessionOverrides(paths.sessions, params.id, (await readJson(request)).patch, { now });
      return { session: readSession(paths.sessions, params.id) };
    },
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
    "GET api/zgap": async ({ settings, t }) => withReasonText(await zgap.status(settings.zgap.url), t),
    "POST api/zgap/connect": async ({ settings, t }) => {
      try {
        return withReasonText(await zgap.connect(settings.zgap.url), t);
      } catch (error) {
        if (error instanceof GatewayFailure) throw new ApiError(502, "zgap.error.connect", { url: settings.zgap.url, reason: t(error.reason.code, error.reason.params) });
        throw error;
      }
    },
    "POST api/zgap/disconnect": async ({ settings, t }) => {
      await zgap.disconnect();
      return withReasonText(await zgap.status(settings.zgap.url), t);
    },
    ...fleet,
  });

  return http.createServer(async (request, response) => {
    const host = request.headers.host;
    if (!allowedHost(host)) return send(response, 403, { error: "host not allowed" });
    const url = requestUrl(request);
    if (!url) return send(response, 400, { error: "bad request" });
    if (url.pathname.startsWith(PEER_PREFIX)) return handlePeer ? handlePeer(request, response, url) : send(response, 404, { error: "not found" });
    const [, given = "", ...rest] = url.pathname.split("/");
    if (!sameSecret(given, device.urlKey)) return send(response, 404, { error: "not found" });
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
        if (!reading) return send(response, 405, { error: "method not allowed" });
        const file = staticFile(webRoot, route);
        if (!file) return send(response, 404, { error: "not found" });
        return send(response, 200, fs.readFileSync(file), CONTENT_TYPES[path.extname(file)] ?? "application/octet-stream");
      }
      const found = api(request.method, route);
      if (!found) return send(response, 404, { error: "not found" });
      const settings = readSettings(paths.settings);
      language = settings.language;
      const result = await found.handler({ request, response, url, params: found.params, settings, t: translator(language) });
      return Array.isArray(result) ? send(response, ...result) : send(response, 200, result);
    } catch (error) {
      return send(response, ...errorReply(error, translator(language)));
    }
  });
}
