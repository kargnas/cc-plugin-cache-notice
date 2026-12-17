import { readCounts } from "../counts.mjs";
import { readHistory } from "../history.mjs";
import { DEFAULT_LANGUAGE, translator } from "../i18n.mjs";
import { APP, deviceName, findPeer, forgetPeer, isDeviceId, newToken, PROTOCOL, routesFrom, sameSecret, savePeer } from "../peers.mjs";
import { listSessions, readSession, sessionDefaults, writeSessionOverrides } from "../sessions.mjs";
import { readNtfyToken, readSettings, SETTINGS_KEYS } from "../settings.mjs";
import { ApiError, errorReply, readJson, router, send, sinceParam } from "./http.mjs";

export const PEER_PREFIX = "/peer/v1/";
const OPEN_ROUTES = new Set(["GET hello", "POST pair"]);
const NO_TOKEN = newToken();

export function createPeerApi({ identity, paths, pairing, ownUrls, save, status, now = Date.now }) {
  const t = translator(DEFAULT_LANGUAGE);

  function caller(request) {
    const id = request.headers["x-cache-notice-device"];
    const token = /^Bearer (\S+)$/.exec(request.headers.authorization ?? "")?.[1] ?? "";
    const peer = isDeviceId(id) ? findPeer(paths.peers, id) : null;
    if (!sameSecret(token, peer?.token ?? NO_TOKEN) || !peer) throw new ApiError(401, "peer.error.unauthorized");
    return peer;
  }

  const routes = router({
    "GET hello": () => ({ app: APP, version: identity.version, protocol: PROTOCOL, id: identity.id, name: identity.name }),
    "POST pair": async ({ request }) => {
      const body = await readJson(request);
      const name = deviceName(body.name);
      if (!isDeviceId(body.id) || body.id === identity.id || name === null) throw new ApiError(400, "peer.error.identity");
      const redeemed = pairing.redeem(body.code);
      if (!redeemed.ok) throw new ApiError(403, `peer.error.${redeemed.reason}`, redeemed.left === undefined ? {} : { left: redeemed.left });
      const peer = savePeer(paths.peers, { id: body.id, name, urls: routesFrom(body.urls), token: newToken(), pairedAt: new Date(now()).toISOString() });
      return { token: peer.token, id: identity.id, name: identity.name, urls: ownUrls() };
    },
    "DELETE pair": ({ peer }) => ({ removed: forgetPeer(paths.peers, peer.id) }),
    "GET settings": () => ({
      settings: readSettings(paths.settings),
      ntfyTokenSet: readNtfyToken(paths.ntfyToken) !== null,
      version: identity.version,
      protocol: PROTOCOL,
      keys: SETTINGS_KEYS,
    }),
    "PATCH settings": async ({ request, response }) => ({ settings: save((await readJson(request)).patch, response) }),
    "GET history": ({ url }) => {
      const history = readHistory(paths.history, sinceParam(url), identity.id);
      return { ...history, recordedFrom: readSettings(paths.settings).history ? history.recordedFrom : null };
    },
    "GET counts": ({ url }) => readCounts(paths.counts, sinceParam(url)),
    "GET status": () => status(),
    "GET sessions": () => ({
      sessions: listSessions(paths.sessions, { now, prune: true }),
      defaults: sessionDefaults(readSettings(paths.settings)),
    }),
    "PATCH sessions/:id": async ({ request, params }) => {
      writeSessionOverrides(paths.sessions, params.id, (await readJson(request)).patch, { now });
      return { session: readSession(paths.sessions, params.id) };
    },
  });

  return async function handlePeer(request, response, url) {
    if (request.headers.origin !== undefined) return send(response, 403, { error: "browsers may not call the peer API" });
    const route = url.pathname.slice(PEER_PREFIX.length);
    const found = routes(request.method, route);
    if (!found) return send(response, 404, { error: "not found" });
    const hasBody = request.method === "POST" || request.method === "PATCH";
    if (hasBody && !String(request.headers["content-type"] ?? "").startsWith("application/json")) return send(response, 415, { error: "the body must be application/json" });
    try {
      const peer = OPEN_ROUTES.has(`${request.method} ${route}`) ? null : caller(request);
      return send(response, 200, await found.handler({ request, response, url, params: found.params, peer }));
    } catch (error) {
      return send(response, ...errorReply(error, t));
    }
  };
}
