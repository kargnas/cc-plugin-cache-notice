import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import { ensureDevice } from "./data.mjs";
import { readJsonFile, withFileLock, writeFileAtomic } from "./files.mjs";

export const ZGAP_CLIENT = "cache-notice";
export const LOOKUP_PATH = "/v1/dashboard/cache-events/lookup";
export const LOOKUP_BATCH = 200;
export const CALL_TIMEOUT_MS = 5_000;
export const CACHE_MS = 10 * 60_000;
const DEVICE_GRANT = "urn:ietf:params:oauth:grant-type:device_code";
// RFC 8628 §3.5: poll every 5 s unless the server says otherwise, and add 5 s after each slow_down.
const DEFAULT_INTERVAL_MS = 5_000;
const SLOW_DOWN_MS = 5_000;
const REFRESH_AHEAD_MS = 60_000;
const LOCK_STALE_MS = 30_000;
const LOCK_WAIT_MS = 2 * CALL_TIMEOUT_MS;
const ERROR_CODE = /^[a-z_]{1,64}$/;
const SYSTEM_INFO_LIMITS = Object.freeze({ hostname: 255, os_name: 32, os_version: 128, os_arch: 32 });

export class GatewayFailure extends Error {
  constructor(mode, code, params = {}) {
    super(code);
    this.name = "GatewayFailure";
    this.mode = mode;
    this.reason = { code, params };
  }
}

const EXPIRED = () => new GatewayFailure("error", "zgap.reason.expired");
const NOT_CONNECTED = () => new GatewayFailure("off", "");

const bounded = (value, limit) => String(value).replace(/[\u0000-\u001f\u007f-\u009f]/gu, "").trim().slice(0, limit) || "unknown";

export const systemInfo = () =>
  Object.fromEntries(Object.entries({ hostname: os.hostname(), os_name: os.type(), os_version: os.release(), os_arch: os.arch() }).map(([key, value]) => [key, bounded(value, SYSTEM_INFO_LIMITS[key])]));

const iso = (ms) => new Date(ms).toISOString();

const parseJson = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

function tokensFrom(body, now) {
  const { access_token: access, refresh_token: refresh, expires_in: accessSeconds, refresh_expires_in: refreshSeconds } = body ?? {};
  if (typeof access !== "string" || !access || typeof refresh !== "string" || !refresh || !(accessSeconds > 0)) return null;
  return {
    accessToken: access,
    refreshToken: refresh,
    accessExpiresAt: iso(now + accessSeconds * 1000),
    refreshExpiresAt: refreshSeconds > 0 ? iso(now + refreshSeconds * 1000) : null,
  };
}

function answerFailure({ status, body }) {
  const code = typeof body?.error === "string" && ERROR_CODE.test(body.error) ? body.error : "—";
  if (status === 503 && code === "source_migration_pending") return new GatewayFailure("error", "zgap.reason.migrating");
  return new GatewayFailure("error", "zgap.reason.gateway", { status: String(status), error: code });
}

export const withReasonText = ({ reason, ...rest }, t) => ({ ...rest, ...(reason ? { reason: t(reason.code, reason.params) } : {}) });

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms).unref());

export function createZgap({ paths, fetch = globalThis.fetch, now = Date.now, log = () => {}, timeoutMs = CALL_TIMEOUT_MS, sleep = wait }) {
  const cache = new Map();
  let pending = null;
  let lastFailure = null;

  function readRecord() {
    try {
      return readJsonFile(paths.zgap);
    } catch (error) {
      if (error instanceof SyntaxError) throw new Error(`${paths.zgap} is not valid JSON`);
      throw error;
    }
  }

  const writeRecord = (record) => writeFileAtomic(paths.zgap, `${JSON.stringify(record, null, 2)}\n`);

  const locked = (task) => withFileLock(paths.zgapLock, task, { waitMs: LOCK_WAIT_MS, staleMs: LOCK_STALE_MS });

  async function post(base, route, body, token) {
    try {
      const response = await fetch(`${base}${route}`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(body),
        redirect: "error",
        signal: AbortSignal.timeout(timeoutMs),
      });
      return { status: response.status, body: parseJson(await response.text()) };
    } catch (error) {
      if (error.name === "TimeoutError") throw new GatewayFailure("unreachable", "zgap.reason.timeout", { seconds: String(timeoutMs / 1000) });
      throw new GatewayFailure("unreachable", "zgap.reason.network", { detail: String(error.cause?.code ?? error.cause?.message ?? error.message) });
    }
  }

  function forget() {
    pending = null;
    cache.clear();
    fs.rmSync(paths.zgap, { force: true });
  }

  async function reconcile(url) {
    if (pending && pending.url !== url) pending = null;
    const record = readRecord();
    if (!record || record.url === url) return;
    await locked(() => {
      if (readRecord()?.url !== url) forget();
    });
  }

  async function status(url) {
    await reconcile(url);
    if (pending && now() >= pending.expiresAt) finish(pending, { code: "zgap.reason.codeExpired", params: {} });
    if (pending) return { state: "pending", url, verificationUri: pending.verificationUri, userCode: pending.userCode, pendingExpiresAt: iso(pending.expiresAt) };
    const record = readRecord();
    if (record) return { state: record.accessToken ? "connected" : "expired", url };
    return { state: "off", url, ...(lastFailure ? { reason: lastFailure } : {}) };
  }

  function finish(flow, failure) {
    if (pending !== flow) return;
    pending = null;
    lastFailure = failure;
  }

  async function poll(flow) {
    while (pending === flow) {
      await sleep(flow.intervalMs);
      if (pending !== flow) return;
      if (now() >= flow.expiresAt) return finish(flow, { code: "zgap.reason.codeExpired", params: {} });
      let answer;
      try {
        answer = await post(flow.url, "/cli/oauth/token", { grant_type: DEVICE_GRANT, client_id: ZGAP_CLIENT, device_code: flow.deviceCode, code_verifier: flow.verifier });
      } catch (failure) {
        if (!(failure instanceof GatewayFailure)) throw failure;
        log(`ZGAP sign-in check failed, trying again: ${failure.reason.params.detail ?? failure.reason.code}`);
        continue;
      }
      if (pending !== flow) return;
      const error = answer.body?.error;
      if (answer.status === 200) {
        const tokens = tokensFrom(answer.body, now());
        if (!tokens) return finish(flow, { code: "zgap.reason.badAnswer", params: {} });
        await locked(() => {
          if (pending === flow) writeRecord({ url: flow.url, ...tokens, connectedAt: iso(now()) });
        });
        cache.clear();
        return finish(flow, null);
      }
      if (error === "authorization_pending") continue;
      if (error === "slow_down") {
        flow.intervalMs += SLOW_DOWN_MS;
        continue;
      }
      if (error === "expired_token") return finish(flow, { code: "zgap.reason.codeExpired", params: {} });
      return finish(flow, answerFailure(answer).reason);
    }
  }

  async function connect(url) {
    await reconcile(url);
    if (pending && now() < pending.expiresAt) return status(url);
    const verifier = randomBytes(32).toString("base64url");
    const answer = await post(url, "/cli/oauth/device_authorization", {
      client_id: ZGAP_CLIENT,
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
      code_challenge_method: "S256",
      device_id: ensureDevice(paths).zgapDeviceId,
      system_info: systemInfo(),
    });
    if (answer.status !== 200) throw answerFailure(answer);
    const { device_code: deviceCode, user_code: userCode, verification_uri: uri, verification_uri_complete: complete, expires_in: expiresIn, interval } = answer.body ?? {};
    const verificationUri = typeof complete === "string" ? complete : uri;
    if (typeof deviceCode !== "string" || typeof userCode !== "string" || !/^https?:\/\//.test(verificationUri ?? "") || !(expiresIn > 0)) {
      throw new GatewayFailure("error", "zgap.reason.badAnswer");
    }
    const flow = { url, deviceCode, verifier, userCode, verificationUri, expiresAt: now() + expiresIn * 1000, intervalMs: interval > 0 ? interval * 1000 : DEFAULT_INTERVAL_MS };
    pending = flow;
    lastFailure = null;
    poll(flow).catch((error) => {
      log(`ZGAP sign-in stopped: ${error.message}`);
      finish(flow, { code: "zgap.reason.internal", params: {} });
    });
    return status(url);
  }

  async function disconnect() {
    pending = null;
    lastFailure = null;
    await locked(forget);
  }

  async function refreshed(staleToken) {
    return locked(async () => {
      const record = readRecord();
      if (!record) throw NOT_CONNECTED();
      if (!record.accessToken) throw EXPIRED();
      if (record.accessToken !== staleToken) return record.accessToken;
      const answer = await post(record.url, "/cli/oauth/token", { grant_type: "refresh_token", client_id: ZGAP_CLIENT, refresh_token: record.refreshToken });
      if (answer.status === 200) {
        const tokens = tokensFrom(answer.body, now());
        if (!tokens) throw new GatewayFailure("error", "zgap.reason.badAnswer");
        writeRecord({ ...record, ...tokens });
        return tokens.accessToken;
      }
      if (answer.body?.error === "invalid_grant") {
        writeRecord({ url: record.url, expiredAt: iso(now()) });
        cache.clear();
        throw EXPIRED();
      }
      throw answerFailure(answer);
    });
  }

  async function accessToken() {
    const record = readRecord();
    if (!record) throw NOT_CONNECTED();
    if (!record.accessToken) throw EXPIRED();
    return Date.parse(record.accessExpiresAt) - now() > REFRESH_AHEAD_MS ? record.accessToken : refreshed(record.accessToken);
  }

  async function lookupBatch(url, batch, since) {
    let token = await accessToken();
    let answer = await post(url, LOOKUP_PATH, { responseIds: batch, since }, token);
    if (answer.status === 401) {
      token = await refreshed(token);
      answer = await post(url, LOOKUP_PATH, { responseIds: batch, since }, token);
    }
    if (answer.status !== 200 || !Array.isArray(answer.body?.events)) throw answerFailure(answer);
    return answer.body.events.filter((event) => typeof event?.responseId === "string");
  }

  function failureView(error) {
    if (error instanceof GatewayFailure) return { mode: error.mode, ...(error.mode === "off" ? {} : { reason: error.reason }) };
    log(`ZGAP lookup failed: ${error.message}`);
    return { mode: "error", reason: { code: "zgap.reason.internal", params: {} } };
  }

  async function lookup(url, responseIds, since) {
    try {
      await reconcile(url);
      const record = readRecord();
      if (!record) return { mode: "off", events: new Map() };
      if (!record.accessToken) throw EXPIRED();
    } catch (error) {
      return { ...failureView(error), events: new Map() };
    }
    const at = now();
    for (const [id, hit] of cache) if (at - hit.at >= CACHE_MS) cache.delete(id);
    const events = new Map();
    const missing = [];
    for (const id of new Set(responseIds)) {
      const hit = cache.get(id);
      if (!hit) missing.push(id);
      else if (hit.event) events.set(id, hit.event);
    }
    const batches = Array.from({ length: Math.ceil(missing.length / LOOKUP_BATCH) }, (_, index) => missing.slice(index * LOOKUP_BATCH, (index + 1) * LOOKUP_BATCH));
    const results = await Promise.allSettled(batches.map((batch) => lookupBatch(url, batch, since)));
    let failure = null;
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        failure ??= failureView(result.reason);
        return;
      }
      const found = new Map(result.value.map((event) => [event.responseId, event]));
      for (const id of batches[index]) {
        const event = found.get(id) ?? null;
        cache.set(id, { at: now(), event });
        if (event) events.set(id, event);
      }
    });
    return { ...(failure ?? { mode: "connected" }), events };
  }

  return {
    status,
    connect,
    disconnect,
    lookup,
    stop: () => {
      pending = null;
    },
  };
}
