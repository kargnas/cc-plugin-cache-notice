import { CAUSES } from "../causes.mjs";
import { readCounts } from "../counts.mjs";
import { enrichHistory } from "../gateway-causes.mjs";
import { readHistory } from "../history.mjs";
import { hasMessage } from "../i18n.mjs";
import { causeText } from "../lines.mjs";
import { browse } from "../mdns.mjs";
import { PAIRING_CODE } from "../pairing.mjs";
import { APP, deviceName, findPeer, forgetPeer, isDeviceId, isToken, PROTOCOL, readPeers, ROUTE_KINDS, routesFrom, savePeer, selectRoute } from "../peers.mjs";
import { isSessionId, listSessions, readSession, sessionDefaults, writeSessionOverrides } from "../sessions.mjs";
import { SettingsError } from "../settings.mjs";
import { SERVER_PORT } from "../service.mjs";
import { tailnetStatus } from "../tailscale.mjs";
import { withReasonText } from "../zgap.mjs";
import { ApiError, readJson, sinceParam } from "./http.mjs";

const DISCOVERY_TTL_MS = 30_000;
const PROBE_TIMEOUT_MS = 1_500;
const PROBE_CONCURRENCY = 8;
const PEER_TIMEOUT_MS = 5_000;
const RESPONSE_LIMIT = 4 * 1024 * 1024;
const REMOTE_MESSAGE = /^(error|peer\.error)\./;
const HOUR_KEY = /^\d{4}-\d{2}-\d{2}T\d{2}$/;

function limiter(size) {
  let running = 0;
  const waiting = [];
  const next = () => {
    if (running >= size || waiting.length === 0) return;
    running += 1;
    const { task, resolve, reject } = waiting.shift();
    task()
      .then(resolve, reject)
      .finally(() => {
        running -= 1;
        next();
      });
  };
  return (task) =>
    new Promise((resolve, reject) => {
      waiting.push({ task, resolve, reject });
      next();
    });
}

async function readLimited(response) {
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.length;
    if (size > RESPONSE_LIMIT) throw new Error(`the answer is larger than ${RESPONSE_LIMIT} bytes`);
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const iso = (ms) => new Date(ms).toISOString();

const plainParams = (params) => Object.fromEntries(Object.entries(params ?? {}).filter(([, value]) => ["string", "number"].includes(typeof value)));

const knownCause = (cause) => typeof cause?.kind === "string" && (cause.kind === "unknown" || CAUSES.some(({ kind }) => kind === cause.kind));

function causeTextOrUnknown(cause, language) {
  if (knownCause(cause)) {
    try {
      return causeText(cause, language);
    } catch {
      return causeText({ kind: "unknown" }, language);
    }
  }
  return causeText({ kind: "unknown" }, language);
}

const validEntry = (entry) => typeof entry === "object" && entry !== null && typeof entry.at === "string" && !Number.isNaN(Date.parse(entry.at));

const validBucket = (bucket) => Number.isInteger(bucket?.responses) && Number.isInteger(bucket?.breaks) && bucket.responses >= 0 && bucket.breaks >= 0;

const validCounts = (counts) =>
  Object.fromEntries(Object.entries(typeof counts === "object" && counts !== null ? counts : {}).filter(([hour, bucket]) => HOUR_KEY.test(hour) && validBucket(bucket)));

const validRecordedFrom = (at) => (at === null || (typeof at === "string" && !Number.isNaN(Date.parse(at))) ? at : undefined);

const validCountedFrom = (hour) => (hour === null || (typeof hour === "string" && HOUR_KEY.test(hour)) ? hour : undefined);

const RESPONSE_LINES = new Set(["breaks", "all", "off"]);

const validIsoOrNull = (value) => (typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null);

const validTextOrNull = (value) => (typeof value === "string" && value.trim() ? value.trim() : null);

function validSessionDefaults(defaults) {
  if (typeof defaults !== "object" || defaults === null || Array.isArray(defaults)) return null;
  if (typeof defaults.enabled !== "boolean" || !RESPONSE_LINES.has(defaults.responseLines)) return null;
  if (typeof defaults.notifyOnToolResponses !== "boolean" || typeof defaults.notifyOnFinalResponse !== "boolean") return null;
  return {
    enabled: defaults.enabled,
    responseLines: defaults.responseLines,
    notifyOnToolResponses: defaults.notifyOnToolResponses,
    notifyOnFinalResponse: defaults.notifyOnFinalResponse,
  };
}

function validRemoteOverrides(raw) {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const out = {};
  if (RESPONSE_LINES.has(raw.responseLines)) out.responseLines = raw.responseLines;
  if (typeof raw.notifyOnToolResponses === "boolean") out.notifyOnToolResponses = raw.notifyOnToolResponses;
  if (typeof raw.notifyOnFinalResponse === "boolean") out.notifyOnFinalResponse = raw.notifyOnFinalResponse;
  return out;
}

function validRemoteSession(entry) {
  if (typeof entry !== "object" || entry === null || Array.isArray(entry) || !isSessionId(entry.id)) return null;
  const overrides = validRemoteOverrides(entry.overrides);
  if (!overrides) return null;
  return {
    id: entry.id,
    project: validTextOrNull(entry.project),
    gitBranch: validTextOrNull(entry.gitBranch),
    model: validTextOrNull(entry.model),
    firstSeenAt: validIsoOrNull(entry.firstSeenAt),
    lastSeenAt: validIsoOrNull(entry.lastSeenAt),
    updatedAt: validIsoOrNull(entry.updatedAt),
    overrides,
  };
}

function readRemoteSessions(body) {
  if (!Array.isArray(body?.sessions)) return null;
  const defaults = validSessionDefaults(body.defaults);
  if (!defaults) return null;
  return { sessions: body.sessions.map(validRemoteSession).filter(Boolean), defaults };
}

const sessionSortTime = (session) => Date.parse(session.lastSeenAt ?? "") || 0;

export function createFleet({ identity, paths, pairing, ownUrls, exposureState, save, run, fetch, mdns, browseMs, zgap, now = Date.now }) {
  const lastSeen = new Map();
  let cache = null;
  let discovering = null;

  async function getJson(url, init, timeoutMs) {
    const response = await fetch(url, { ...init, redirect: "error", signal: AbortSignal.timeout(timeoutMs) });
    return { status: response.status, body: await readLimited(response) };
  }

  const networkReason = (error, t) => (error.name === "TimeoutError" ? t("fleet.reason.timeout") : String(error.cause?.code ?? error.cause?.message ?? error.message));

  async function hello(url) {
    try {
      const { status, body } = await getJson(`${url}/peer/v1/hello`, {}, PROBE_TIMEOUT_MS);
      if (status !== 200 || body?.app !== APP || !isDeviceId(body.id)) return null;
      return {
        id: body.id,
        name: deviceName(body.name) ?? body.id.slice(0, 8),
        version: typeof body.version === "string" ? body.version : null,
        protocol: Number.isInteger(body.protocol) ? body.protocol : null,
      };
    } catch {
      return null;
    }
  }

  async function discover() {
    const found = new Map();
    const probed = new Set();
    const schedule = limiter(PROBE_CONCURRENCY);
    const probe = (kind, url) => {
      if (probed.has(url)) return null;
      probed.add(url);
      return schedule(async () => {
        const answer = await hello(url);
        if (!answer || answer.id === identity.id) return;
        const device = found.get(answer.id) ?? { ...answer, routes: {} };
        device.routes[kind] ??= url;
        found.set(answer.id, device);
      });
    };
    const pairedProbes = readPeers(paths.peers).flatMap((peer) => ROUTE_KINDS.filter((kind) => peer.urls?.[kind]).map((kind) => probe(kind, peer.urls[kind])));
    const tailnet = tailnetStatus(run).then(async (status) => {
      if (status.available) await Promise.all(status.hosts.map((host) => probe("tailnet", `https://${host}:${SERVER_PORT}`)));
      return status;
    });
    const lan = browse({ options: mdns, durationMs: browseMs }).then(
      async (services) => {
        const others = services.filter((service) => service.id !== identity.id);
        await Promise.all(others.flatMap((service) => service.addresses.map((address) => probe("lan", `http://${address}:${service.port}`))));
        return { available: true };
      },
      (error) => ({ available: false, reason: "mdnsFailed", detail: error.message }),
    );
    const [tailnetSource, lanSource] = await Promise.all([tailnet, lan, ...pairedProbes]);
    const at = now();
    for (const id of found.keys()) lastSeen.set(id, at);
    for (const peer of readPeers(paths.peers)) {
      const routes = { ...peer.urls, ...found.get(peer.id)?.routes };
      if (JSON.stringify(routes) !== JSON.stringify(peer.urls)) savePeer(paths.peers, { ...peer, urls: routes });
    }
    cache = { at, devices: found, sources: { tailnet: tailnetSource, lan: lanSource } };
    return cache;
  }

  const rediscover = () => (discovering ??= discover().finally(() => (discovering = null)));

  const current = () => (cache && now() - cache.at < DISCOVERY_TTL_MS ? cache : rediscover());

  const routesFor = async (peer) => (selectRoute(peer.urls) ? cache : await current())?.devices.get(peer.id)?.routes ?? peer.urls;

  function deviceRow(id, seen, peer) {
    const routes = seen?.routes ?? peer?.urls ?? {};
    return {
      id,
      name: seen?.name ?? peer.name,
      self: false,
      routes,
      route: selectRoute(routes)?.kind ?? null,
      version: seen?.version ?? null,
      protocol: seen?.protocol ?? null,
      paired: Boolean(peer),
      pairedAt: peer?.pairedAt ?? null,
      reachable: Boolean(seen),
      lastSeen: lastSeen.has(id) ? iso(lastSeen.get(id)) : null,
    };
  }

  function sourceView(source, t) {
    if (source.available) return { available: true };
    return { available: false, reason: source.reason, message: t(`fleet.source.${source.reason}`, { detail: source.detail ?? "" }) };
  }

  function view(found, t) {
    const peers = readPeers(paths.peers);
    const ids = [...new Set([...peers.map((peer) => peer.id), ...found.devices.keys()])];
    const others = ids.map((id) => deviceRow(id, found.devices.get(id), peers.find((peer) => peer.id === id)));
    others.sort((a, b) => Number(b.paired) - Number(a.paired) || a.name.localeCompare(b.name));
    const routes = ownUrls();
    const self = { id: identity.id, name: identity.name, self: true, routes, route: selectRoute(routes)?.kind ?? null, version: identity.version, protocol: PROTOCOL, paired: false, pairedAt: null, reachable: true, lastSeen: iso(now()) };
    const exposure = Object.fromEntries(Object.entries(exposureState()).map(([kind, state]) => [kind, { ...state, error: state.error && t(state.error.code, state.error.params) }]));
    return { devices: [self, ...others], sources: { tailnet: sourceView(found.sources.tailnet, t), lan: sourceView(found.sources.lan, t) }, exposure, discoveredAt: iso(found.at) };
  }

  async function callPeer(peer, method, route, body, t) {
    const target = selectRoute(await routesFor(peer));
    if (!target) return { unreachable: t("fleet.reason.noRoute") };
    const headers = { authorization: `Bearer ${peer.token}`, "x-cache-notice-device": identity.id, ...(body === undefined ? {} : { "content-type": "application/json" }) };
    try {
      return await getJson(`${target.url}/peer/v1/${route}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }, PEER_TIMEOUT_MS);
    } catch (error) {
      return { unreachable: networkReason(error, t) };
    }
  }

  function remoteReason({ status, body }, t) {
    if (typeof body?.code === "string" && REMOTE_MESSAGE.test(body.code) && hasMessage(body.code)) return t(body.code, plainParams(body.params));
    return typeof body?.error === "string" ? body.error : `HTTP ${status}`;
  }

  const unknownKeysOf = (body) => (Array.isArray(body?.unknownKeys) ? { unknownKeys: body.unknownKeys.filter((key) => typeof key === "string") } : {});

  function outcome(peer, answer, t) {
    const device = { id: peer.id, name: peer.name };
    if (answer.unreachable !== undefined) return { ...device, result: "unreachable", reason: answer.unreachable };
    if (answer.status === 200) return { ...device, result: "ok", settings: answer.body?.settings ?? null };
    return { ...device, result: "rejected", reason: remoteReason(answer, t), ...unknownKeysOf(answer.body) };
  }

  function answerOrThrow(peer, answer, t) {
    const result = outcome(peer, answer, t);
    if (result.result === "ok") return answer.body;
    if (result.result === "unreachable") throw new ApiError(502, "fleet.error.unreachable", { name: peer.name, reason: result.reason });
    const status = [400, 422].includes(answer.status) ? answer.status : answer.status < 500 ? 409 : 502;
    throw new ApiError(status, "fleet.error.peer", { name: peer.name, reason: result.reason }, unknownKeysOf(answer.body));
  }

  function pairedPeer(id) {
    const peer = isDeviceId(id) ? findPeer(paths.peers, id) : null;
    if (!peer) throw new ApiError(404, "fleet.error.notPaired");
    return peer;
  }

  function applySelf(patch, response, t) {
    const device = { id: identity.id, name: identity.name, self: true };
    try {
      return { ...device, result: "ok", settings: save(patch, response) };
    } catch (error) {
      if (!(error instanceof SettingsError)) throw error;
      return { ...device, result: "rejected", reason: t(error.code, error.params), ...(error.unknownKeys ? { unknownKeys: error.unknownKeys } : {}) };
    }
  }

  async function applyTo(target, patch, response, t) {
    if (target === "self" || target === identity.id) return applySelf(patch, response, t);
    const peer = isDeviceId(target) ? findPeer(paths.peers, target) : null;
    if (!peer) return { id: target, name: null, result: "rejected", reason: t("fleet.error.notPaired") };
    return outcome(peer, await callPeer(peer, "PATCH", "settings", { patch }, t), t);
  }

  async function fromEveryDevice(route, since, own, read, t) {
    const query = since === null ? route : `${route}?since=${encodeURIComponent(iso(since))}`;
    const peers = readPeers(paths.peers);
    const answers = await Promise.all(peers.map((peer) => callPeer(peer, "GET", query, undefined, t)));
    const devices = [{ id: identity.id, name: identity.name, self: true, data: own }];
    const unreachable = [];
    answers.forEach((answer, index) => {
      const peer = peers[index];
      const data = answer.status === 200 ? read(answer.body) : null;
      if (data === null) unreachable.push({ id: peer.id, name: peer.name, reason: answer.unreachable ?? remoteReason(answer, t) });
      else devices.push({ id: peer.id, name: peer.name, self: false, data });
    });
    return { devices, unreachable };
  }

  async function pair({ request, t }) {
    const body = await readJson(request);
    if (typeof body.code !== "string" || !PAIRING_CODE.test(body.code)) throw new ApiError(400, "fleet.error.code");
    const seen = isDeviceId(body.id) ? (await current()).devices.get(body.id) : null;
    if (!seen) throw new ApiError(404, "fleet.error.notFound");
    if (seen.protocol !== PROTOCOL) throw new ApiError(409, "fleet.error.protocol", { name: seen.name, protocol: String(seen.protocol), expected: String(PROTOCOL) });
    const target = selectRoute(seen.routes);
    let answer;
    try {
      const payload = { code: body.code, id: identity.id, name: identity.name, urls: ownUrls() };
      answer = await getJson(`${target.url}/peer/v1/pair`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }, PEER_TIMEOUT_MS);
    } catch (error) {
      throw new ApiError(502, "fleet.error.unreachable", { name: seen.name, reason: networkReason(error, t) });
    }
    if (answer.status !== 200) answerOrThrow(seen, answer, t);
    if (answer.body?.id !== seen.id || !isToken(answer.body.token)) throw new ApiError(502, "fleet.error.badAnswer", { name: seen.name });
    const peer = savePeer(paths.peers, {
      id: seen.id,
      name: deviceName(answer.body.name) ?? seen.name,
      urls: { ...routesFrom(answer.body.urls), ...seen.routes },
      token: answer.body.token,
      pairedAt: iso(now()),
    });
    return { device: deviceRow(peer.id, seen, peer) };
  }

  return {
    "GET api/fleet": async ({ t }) => view(await current(), t),
    "POST api/fleet/discover": async ({ t }) => view(await rediscover(), t),
    "POST api/fleet/pair": pair,
    "DELETE api/fleet/peers/:id": async ({ params, t }) => {
      const peer = pairedPeer(params.id);
      const result = outcome(peer, await callPeer(peer, "DELETE", "pair", undefined, t), t);
      forgetPeer(paths.peers, peer.id);
      return { removed: true, peer: result.result, ...(result.reason === undefined ? {} : { reason: result.reason }) };
    },
    "GET api/fleet/peers/:id/settings": async ({ params, t }) => {
      const peer = pairedPeer(params.id);
      return answerOrThrow(peer, await callPeer(peer, "GET", "settings", undefined, t), t);
    },
    "PATCH api/fleet/peers/:id/settings": async ({ request, params, t }) => {
      const peer = pairedPeer(params.id);
      const { patch } = await readJson(request);
      return answerOrThrow(peer, await callPeer(peer, "PATCH", "settings", { patch }, t), t);
    },
    "GET api/fleet/peers/:id/status": async ({ params, t }) => {
      const peer = pairedPeer(params.id);
      const answer = await callPeer(peer, "GET", "status", undefined, t);
      if (answer.status === 404) throw new ApiError(409, "fleet.error.noStatus", { name: peer.name });
      return answerOrThrow(peer, answer, t);
    },
    "POST api/fleet/apply": async ({ request, response, t }) => {
      const { targets, patch } = await readJson(request);
      if (!Array.isArray(targets) || targets.length === 0 || !targets.every((target) => typeof target === "string") || new Set(targets).size !== targets.length) {
        throw new ApiError(400, "fleet.error.targets");
      }
      return { results: await Promise.all(targets.map((target) => applyTo(target, patch, response, t))) };
    },
    "GET api/fleet/history": async ({ url, settings, t }) => {
      const since = sinceParam(url);
      const read = (body) => (Array.isArray(body?.entries) ? { entries: body.entries.filter(validEntry), recordedFrom: validRecordedFrom(body.recordedFrom) } : null);
      const own = readHistory(paths.history, since, identity.id);
      const { devices, unreachable } = await fromEveryDevice("history", since, { ...own, recordedFrom: settings.history ? own.recordedFrom : null }, read, t);
      const merged = devices
        .flatMap(({ id, name, data }) => data.entries.map((entry) => ({ ...entry, device: id, deviceName: name, causeText: causeTextOrUnknown(entry.cause, settings.language) })))
        .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
      const { entries, gateway } = await enrichHistory(merged, since, (ids, from) => zgap.lookup(settings.zgap.url, ids, from));
      return { entries, devices: devices.map(({ id, name, self, data }) => ({ id, name, self, entries: data.entries.length, recordedFrom: data.recordedFrom })), unreachable, gateway: withReasonText(gateway, t) };
    },
    "GET api/fleet/counts": async ({ url, t }) => {
      const since = sinceParam(url);
      const read = (body) => (typeof body?.counts === "object" && body.counts !== null ? { counts: validCounts(body.counts), countedFrom: validCountedFrom(body.countedFrom) } : null);
      const { devices, unreachable } = await fromEveryDevice("counts", since, readCounts(paths.counts, since), read, t);
      const total = {};
      for (const { data } of devices) {
        for (const [hour, bucket] of Object.entries(data.counts)) {
          const sum = total[hour] ?? { responses: 0, breaks: 0 };
          total[hour] = { responses: sum.responses + bucket.responses, breaks: sum.breaks + bucket.breaks };
        }
      }
      return { devices: devices.map(({ id, name, self, data }) => ({ id, name, self, ...data })), total, unreachable };
    },
    "GET api/fleet/sessions": async ({ url, settings, t }) => {
      const target = url.searchParams.get("device") || null;
      const includeSelf = target === null || target === "self" || target === identity.id;
      const peers = target === null ? readPeers(paths.peers) : includeSelf ? [] : [pairedPeer(target)];
      const devices = includeSelf
        ? [{ id: identity.id, name: identity.name, self: true, data: { sessions: listSessions(paths.sessions, { now, prune: true }), defaults: sessionDefaults(settings) } }]
        : [];
      const answers = await Promise.all(peers.map((peer) => callPeer(peer, "GET", "sessions", undefined, t)));
      const unreachable = [];
      answers.forEach((answer, index) => {
        const peer = peers[index];
        if (answer.status === 200) {
          const data = readRemoteSessions(answer.body);
          if (data) devices.push({ id: peer.id, name: peer.name, self: false, data });
          else unreachable.push({ id: peer.id, name: peer.name, reason: t("fleet.error.badAnswer", { name: peer.name }) });
        } else if (answer.status === 404) {
          unreachable.push({ id: peer.id, name: peer.name, reason: t("fleet.reason.noSessions") });
        } else {
          unreachable.push({ id: peer.id, name: peer.name, reason: answer.unreachable ?? remoteReason(answer, t) });
        }
      });
      const sessions = devices
        .flatMap(({ id, name, self, data }) => data.sessions.map((session) => ({ ...session, device: id, deviceName: name, self })))
        .sort((a, b) => sessionSortTime(b) - sessionSortTime(a) || a.deviceName.localeCompare(b.deviceName) || a.id.localeCompare(b.id));
      return {
        sessions,
        devices: devices.map(({ id, name, self, data }) => ({ id, name, self, sessions: data.sessions.length, defaults: data.defaults })),
        unreachable,
      };
    },
    "PATCH api/fleet/sessions/:device/:id": async ({ request, params, t }) => {
      if (!isSessionId(params.id)) throw new SettingsError("error.sessionId");
      const { patch } = await readJson(request);
      if (params.device === "self" || params.device === identity.id) {
        writeSessionOverrides(paths.sessions, params.id, patch, { now });
        return { session: { ...readSession(paths.sessions, params.id), device: identity.id, deviceName: identity.name, self: true } };
      }
      const peer = pairedPeer(params.device);
      const answer = await callPeer(peer, "PATCH", `sessions/${encodeURIComponent(params.id)}`, { patch }, t);
      if (answer.status === 404) throw new ApiError(409, "fleet.error.noSessions", { name: peer.name });
      const body = answerOrThrow(peer, answer, t);
      const session = validRemoteSession(body?.session);
      if (!session) throw new ApiError(502, "fleet.error.badAnswer", { name: peer.name });
      return { session: { ...session, device: peer.id, deviceName: peer.name, self: false } };
    },
    "POST api/pairing-code": () => ({ ...pairing.issue(), name: identity.name, exposed: Object.keys(ownUrls()).length > 0 }),
  };
}
