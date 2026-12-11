import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { ensureDevice, ZGAP_DEVICE_ID } from "../src/data.mjs";
import { gatewayCauses, gatewayDetail, REQUEST_LEAD_MS } from "../src/gateway-causes.mjs";
import { appendHistory, HISTORY_VERSION } from "../src/history.mjs";
import { startServer } from "../src/server/run.mjs";
import { applyPatch, normalizeSettings } from "../src/settings.mjs";
import { createZgap, LOOKUP_PATH } from "../src/zgap.mjs";
import { listen, request, ROOT, tempData, tempDir } from "./helpers.mjs";

const SECRET = "-SECRET";
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function until(check, ms = 5_000) {
  const end = Date.now() + ms;
  while (!(await check())) {
    if (Date.now() > end) throw new Error("condition not met in time");
    await delay(10);
  }
}

async function mockGateway({ known = new Map() } = {}) {
  const calls = { device: [], token: [], refresh: [], lookup: [] };
  const access = new Set();
  const refresh = new Set();
  let serial = 0;
  const gateway = { calls, access, known, deviceAnswers: [], rejectRefresh: false, lookupAnswer: null, refreshDelayMs: 0, lookupDelayMs: 0, expiresIn: 86_400 };
  gateway.issue = () => {
    serial += 1;
    const pair = { access_token: `ACCESS-${serial}${SECRET}`, refresh_token: `REFRESH-${serial}${SECRET}` };
    access.add(pair.access_token);
    refresh.add(pair.refresh_token);
    return { ...pair, token_type: "Bearer", expires_in: gateway.expiresIn, refresh_expires_in: 2_592_000 };
  };
  gateway.server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    const reply = (status, payload) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(payload));
    };
    if (req.url === "/cli/oauth/device_authorization") {
      calls.device.push(body);
      const verification = `${gateway.url}/console/cli-auth`;
      return reply(200, { device_code: "DEVICE-CODE", user_code: "ABCD2345", verification_uri: verification, verification_uri_complete: `${verification}?device_code=DEVICE-CODE&user_code=ABCD2345`, expires_in: 300, interval: 0.01 });
    }
    if (req.url === "/cli/oauth/token" && body.grant_type === "refresh_token") {
      calls.refresh.push(body);
      await delay(gateway.refreshDelayMs);
      if (gateway.rejectRefresh || !refresh.delete(body.refresh_token)) return reply(400, { error: "invalid_grant" });
      access.clear();
      return reply(200, gateway.issue());
    }
    if (req.url === "/cli/oauth/token") {
      calls.token.push(body);
      const next = gateway.deviceAnswers.shift() ?? "approve";
      if (next === "drop") return req.socket.destroy();
      return next === "approve" ? reply(200, gateway.issue()) : reply(400, { error: next });
    }
    if (req.url === LOOKUP_PATH) {
      const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? "")?.[1];
      calls.lookup.push({ ...body, token });
      await delay(gateway.lookupDelayMs);
      if (gateway.lookupAnswer) return reply(gateway.lookupAnswer.status, gateway.lookupAnswer.body);
      if (!access.has(token)) return reply(401, { error: "invalid_token" });
      return reply(200, { events: body.responseIds.filter((id) => known.has(id)).map((id) => ({ responseId: id, ...known.get(id) })) });
    }
    return reply(404, { error: "not_found" });
  });
  gateway.url = await listen(gateway.server);
  gateway.close = () => {
    gateway.server.closeAllConnections();
    gateway.server.close();
  };
  return gateway;
}

const instantSleep = (waits) => (ms) => {
  waits.push(ms);
  return new Promise((resolve) => setImmediate(resolve));
};

async function signIn(zgap, gateway) {
  await zgap.connect(gateway.url);
  await until(async () => (await zgap.status(gateway.url)).state === "connected");
}

const event = (fields) => ({ responseModel: "claude-opus-5-5", cacheTtl: "1h", prevCachedTokens: 200_000, prefixChanges: "", topEffort: "high", prevTopEffort: "high", directiveEffort: "high", messageCount: 40, prevMessageCount: 39, sharedMessageCount: 38, accountChanged: false, ...fields });

test("zgap.url defaults to the public gateway and accepts only https, or http on this machine", () => {
  assert.equal(normalizeSettings({}).zgap.url, "https://ai-proxy.zz.gg");
  assert.equal(applyPatch(normalizeSettings({}), { zgap: { url: "https://gateway.example.com/" } }).zgap.url, "https://gateway.example.com");
  assert.equal(applyPatch(normalizeSettings({}), { zgap: { url: "http://127.0.0.1:8080" } }).zgap.url, "http://127.0.0.1:8080");
  for (const url of ["http://gateway.example.com", "ftp://gateway.example.com", "https://user:pw@example.com", "https://gateway.example.com/?a=1", "not a url", 5]) {
    assert.throws(() => applyPatch(normalizeSettings({}), { zgap: { url } }), { code: "zgap.error.url" }, String(url));
  }
  assert.throws(() => applyPatch(normalizeSettings({}), { zgap: { url: "https://gateway.example.com", token: "x" } }), { unknownKeys: ["zgap.token"] });
});

test("a device.json without a ZGAP device ID gets one once, and keeps its identity", () => {
  const paths = tempData();
  fs.mkdirSync(paths.data, { recursive: true });
  fs.writeFileSync(paths.device, JSON.stringify({ id: "3d6f0a52-1111-4222-8333-944455556666", urlKey: "k3y" }));
  const first = ensureDevice(paths);
  assert.equal(first.id, "3d6f0a52-1111-4222-8333-944455556666");
  assert.equal(first.urlKey, "k3y");
  assert.match(first.zgapDeviceId, ZGAP_DEVICE_ID);
  assert.deepEqual(JSON.parse(fs.readFileSync(paths.device, "utf8")), first);
  assert.deepEqual(ensureDevice(paths), first);
  assert.match(ensureDevice(tempData()).zgapDeviceId, ZGAP_DEVICE_ID);
});

test("the device flow sends PKCE, the device ID and system info, waits while pending, slows down when told, and stores the tokens 0600", async () => {
  const gateway = await mockGateway();
  gateway.deviceAnswers.push("authorization_pending", "slow_down", "authorization_pending");
  const paths = tempData();
  const waits = [];
  const zgap = createZgap({ paths, sleep: instantSleep(waits) });
  try {
    const started = await zgap.connect(gateway.url);
    assert.equal(started.state, "pending");
    assert.equal(started.userCode, "ABCD2345");
    assert.equal(started.verificationUri, `${gateway.url}/console/cli-auth?device_code=DEVICE-CODE&user_code=ABCD2345`);
    assert.ok(Date.parse(started.pendingExpiresAt) > Date.now());

    const [sent] = gateway.calls.device;
    assert.equal(sent.client_id, "cache-notice");
    assert.equal(sent.code_challenge_method, "S256");
    assert.match(sent.code_challenge, /^[A-Za-z0-9_-]{43}$/);
    assert.equal(sent.device_id, ensureDevice(paths).zgapDeviceId);
    assert.deepEqual(Object.keys(sent.system_info).sort(), ["hostname", "os_arch", "os_name", "os_version"]);
    assert.ok(Object.values(sent.system_info).every((value) => typeof value === "string" && value.trim() !== ""));

    await until(async () => (await zgap.status(gateway.url)).state === "connected");
    assert.deepEqual(waits, [10, 10, 5_010, 5_010]);
    assert.equal(gateway.calls.token.length, 4);
    for (const call of gateway.calls.token) {
      assert.equal(call.grant_type, "urn:ietf:params:oauth:grant-type:device_code");
      assert.equal(call.device_code, "DEVICE-CODE");
      assert.equal(createHash("sha256").update(call.code_verifier).digest("base64url"), sent.code_challenge);
    }
    assert.equal(fs.statSync(paths.zgap).mode & 0o777, 0o600);
    assert.deepEqual(await zgap.status(gateway.url), { state: "connected", url: gateway.url });
  } finally {
    zgap.stop();
    gateway.close();
  }
});

test("connecting again while a code is pending shows the same code, and disconnecting cancels it", async () => {
  const gateway = await mockGateway();
  const zgap = createZgap({ paths: tempData(), sleep: () => new Promise(() => {}) });
  try {
    const first = await zgap.connect(gateway.url);
    assert.deepEqual(await zgap.connect(gateway.url), first);
    assert.equal(gateway.calls.device.length, 1);
    await zgap.disconnect();
    assert.deepEqual(await zgap.status(gateway.url), { state: "off", url: gateway.url });
  } finally {
    gateway.close();
  }
});

test("a sign-in code that expires before approval leaves ZGAP off and says why", async () => {
  const gateway = await mockGateway();
  gateway.deviceAnswers.push("authorization_pending", "expired_token");
  const paths = tempData();
  const zgap = createZgap({ paths, sleep: instantSleep([]) });
  try {
    await zgap.connect(gateway.url);
    await until(async () => (await zgap.status(gateway.url)).state === "off");
    assert.deepEqual(await zgap.status(gateway.url), { state: "off", url: gateway.url, reason: { code: "zgap.reason.codeExpired", params: {} } });
    assert.equal(fs.existsSync(paths.zgap), false);
  } finally {
    gateway.close();
  }
});

const CHILD = `
import fs from "node:fs";
import { dataPaths } from ${JSON.stringify(pathToFileURL(path.join(ROOT, "src", "data.mjs")).href)};
import { createZgap } from ${JSON.stringify(pathToFileURL(path.join(ROOT, "src", "zgap.mjs")).href)};
const zgap = createZgap({ paths: dataPaths(process.env.ZGAP_TEST_DATA) });
console.log("ready");
while (!fs.existsSync(process.env.ZGAP_TEST_GO)) await new Promise((resolve) => setTimeout(resolve, 5));
const answer = await zgap.lookup(process.env.ZGAP_TEST_URL, ["msg_a"], "2026-12-11T00:00:00.000Z");
console.log(JSON.stringify({ mode: answer.mode, found: [...answer.events.keys()] }));
`;

function child(env) {
  const process_ = spawn(process.execPath, ["--input-type=module", "-e", CHILD], { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "inherit"] });
  let output = "";
  const ready = new Promise((resolve) => process_.stdout.on("data", (chunk) => (output += chunk) && output.includes("ready") && resolve()));
  const done = new Promise((resolve) => process_.on("exit", (code) => resolve({ code, answer: JSON.parse(output.trim().split("\n").at(-1)) })));
  return { ready, done };
}

test("two processes that refresh at once make one refresh call, and both end with a working token", async () => {
  const gateway = await mockGateway({ known: new Map([["msg_a", event({})]]) });
  const paths = tempData();
  const zgap = createZgap({ paths });
  try {
    gateway.expiresIn = 30;
    await signIn(zgap, gateway);
    gateway.expiresIn = 86_400;
    gateway.refreshDelayMs = 300;
    const go = path.join(tempDir(), "go");
    const env = { ZGAP_TEST_DATA: paths.data, ZGAP_TEST_GO: go, ZGAP_TEST_URL: gateway.url };
    const children = [child(env), child(env)];
    await Promise.all(children.map(({ ready }) => ready));
    fs.writeFileSync(go, "");
    const results = await Promise.all(children.map(({ done }) => done));
    assert.deepEqual(results, [{ code: 0, answer: { mode: "connected", found: ["msg_a"] } }, { code: 0, answer: { mode: "connected", found: ["msg_a"] } }]);
    assert.equal(gateway.calls.refresh.length, 1);
    assert.equal(new Set(gateway.calls.lookup.map(({ token }) => token)).size, 1, "both used the one new token");
    assert.equal((await zgap.status(gateway.url)).state, "connected");
  } finally {
    gateway.close();
  }
});

test("a refresh token the gateway rejects leaves ZGAP expired, with no tokens on disk", async () => {
  const gateway = await mockGateway();
  const paths = tempData();
  const zgap = createZgap({ paths, sleep: instantSleep([]) });
  try {
    await signIn(zgap, gateway);
    gateway.access.clear();
    gateway.rejectRefresh = true;
    const answer = await zgap.lookup(gateway.url, ["msg_a"], "2026-12-11T00:00:00.000Z");
    assert.equal(answer.mode, "error");
    assert.equal(answer.reason.code, "zgap.reason.expired");
    assert.equal((await zgap.status(gateway.url)).state, "expired");
    assert.equal(fs.readFileSync(paths.zgap, "utf8").includes(SECRET), false);
    assert.equal((await zgap.lookup(gateway.url, ["msg_b"], "2026-12-11T00:00:00.000Z")).reason.code, "zgap.reason.expired");
    assert.equal(gateway.calls.refresh.length, 1, "an expired sign-in is not retried");
  } finally {
    gateway.close();
  }
});

test("lookups go in batches of at most 200 with the given since, and a cached answer makes no call", async () => {
  const ids = Array.from({ length: 450 }, (_, index) => `msg_${index}`);
  const gateway = await mockGateway({ known: new Map([["msg_7", event({ accountChanged: true })], ["msg_420", event({})]]) });
  const zgap = createZgap({ paths: tempData(), sleep: instantSleep([]) });
  try {
    await signIn(zgap, gateway);
    const first = await zgap.lookup(gateway.url, [...ids, "msg_7"], "2026-12-10T08:00:00.000Z");
    assert.equal(first.mode, "connected");
    assert.deepEqual([...first.events.keys()].sort(), ["msg_420", "msg_7"]);
    assert.deepEqual(gateway.calls.lookup.map(({ responseIds }) => responseIds.length).sort((a, b) => a - b), [50, 200, 200]);
    assert.equal(new Set(gateway.calls.lookup.flatMap(({ responseIds }) => responseIds)).size, 450);
    assert.ok(gateway.calls.lookup.every(({ since }) => since === "2026-12-10T08:00:00.000Z"));

    const again = await zgap.lookup(gateway.url, ids, "2026-12-10T08:00:00.000Z");
    assert.equal(gateway.calls.lookup.length, 3, "known and unknown IDs are both cached");
    assert.deepEqual([...again.events.keys()].sort(), ["msg_420", "msg_7"]);
  } finally {
    gateway.close();
  }
});

test("a rejected access token is refreshed once and the lookup retried; 503 and a silent gateway give error and unreachable", async () => {
  const gateway = await mockGateway({ known: new Map([["msg_a", event({})]]) });
  const zgap = createZgap({ paths: tempData(), sleep: instantSleep([]), timeoutMs: 200 });
  try {
    await signIn(zgap, gateway);
    gateway.access.clear();
    const retried = await zgap.lookup(gateway.url, ["msg_a"], "2026-12-11T00:00:00.000Z");
    assert.equal(retried.mode, "connected");
    assert.deepEqual([...retried.events.keys()], ["msg_a"]);
    assert.equal(gateway.calls.refresh.length, 1);
    assert.deepEqual(gateway.calls.lookup.map(({ token }) => token.split("-")[1]), ["1", "2"]);

    gateway.lookupAnswer = { status: 503, body: { error: "source_migration_pending", message: "Usage history is being migrated." } };
    assert.deepEqual(await zgap.lookup(gateway.url, ["msg_b"], "2026-12-11T00:00:00.000Z"), { mode: "error", reason: { code: "zgap.reason.migrating", params: {} }, events: new Map() });

    gateway.lookupAnswer = { status: 500, body: { error: "internal_error" } };
    assert.deepEqual((await zgap.lookup(gateway.url, ["msg_b"], "2026-12-11T00:00:00.000Z")).reason, { code: "zgap.reason.gateway", params: { status: "500", error: "internal_error" } });

    gateway.lookupAnswer = null;
    gateway.lookupDelayMs = 1_000;
    const silent = await zgap.lookup(gateway.url, ["msg_c"], "2026-12-11T00:00:00.000Z");
    assert.equal(silent.mode, "unreachable");
    assert.equal(silent.reason.code, "zgap.reason.timeout");
    assert.equal((await zgap.status(gateway.url)).state, "connected", "a failed lookup does not sign out");
  } finally {
    gateway.close();
  }
});

test("gateway facts become causes only for a cause the transcript could not find", () => {
  const cases = [
    [{ accountChanged: true, prefixChanges: "tools" }, [{ kind: "account" }]],
    [{ accountChanged: true, account: "#9640", prevAccount: "#20f3" }, [{ kind: "account", from: "#20f3", to: "#9640" }]],
    [{ accountChanged: true, account: null, prevAccount: "#20f3" }, [{ kind: "account", from: "#20f3" }]],
    [{ prefixChanges: "system.0,tools" }, [{ kind: "tools" }]],
    [{ prefixChanges: "system.0" }, []],
    [{ prefixChanges: "system.2" }, [{ kind: "system" }]],
    [{ prefixChanges: "system" }, [{ kind: "system" }]],
    [{ sharedMessageCount: 10, prevMessageCount: 39 }, [{ kind: "edited" }]],
    [{ sharedMessageCount: 38, prevMessageCount: 39 }, []],
    [{ topEffort: "low", prevTopEffort: "high" }, [{ kind: "effort", from: "high", to: "low" }]],
    [{ topEffort: "high", prevTopEffort: "" }, [{ kind: "effort", to: "high" }]],
    [{ topEffort: "high", prevTopEffort: null }, []],
    [{ accountChanged: null, prefixChanges: null, sharedMessageCount: null, prevMessageCount: null }, []],
    [{ prefixChanges: "output_config,tools", topEffort: "max" }, [{ kind: "tools" }, { kind: "effort", from: "high", to: "max" }]],
  ];
  for (const [fields, causes] of cases) assert.deepEqual(gatewayCauses(event(fields)), causes, JSON.stringify(fields));

  const switched = event({ accountChanged: true, account: "#9640", prevAccount: "#20f3" });
  assert.deepEqual(gatewayDetail(switched, { kind: "unknown" }), {
    accountChanged: true,
    account: "#9640",
    prevAccount: "#20f3",
    causes: [{ kind: "account", from: "#20f3", to: "#9640" }],
    responseModel: "claude-opus-5-5",
    cacheTtl: "1h",
    clientTool: null,
    clientVersion: null,
  });
  assert.deepEqual(
    (({ clientTool, clientVersion }) => ({ clientTool, clientVersion }))(gatewayDetail(event({ clientTool: "magpie", clientVersion: "0.11.2" }), { kind: "tools", added: ["advisor"], removed: [] })),
    { clientTool: "magpie", clientVersion: "0.11.2" },
    "the client shows whatever cause won",
  );
  assert.deepEqual(gatewayDetail(switched, { kind: "first" }).causes, [{ kind: "account", from: "#20f3", to: "#9640" }]);
  for (const local of [{ kind: "expired", gapMs: 1, lifetimeMs: 1 }, { kind: "compaction" }, { kind: "tools", added: ["SendMessage"], removed: [] }, { kind: "a-newer-cause" }]) {
    assert.deepEqual(gatewayDetail(switched, local).causes, [], `local cause ${local.kind} wins`);
  }
  assert.equal("account" in gatewayDetail(event({ accountChanged: true }), { kind: "unknown" }), false, "members get no labels");
});

async function serverWith(gateway, { log = () => {} } = {}) {
  const paths = tempData();
  fs.mkdirSync(paths.data, { recursive: true });
  fs.writeFileSync(paths.settings, JSON.stringify({ zgap: { url: gateway.url } }));
  const system = { platform: "darwin", home: tempDir("cache-notice-home-"), env: {}, uid: 501, run: async () => ({ status: 1, stdout: "", stderr: "" }), wait: () => {} };
  const running = await startServer({ paths, root: ROOT, port: 0, lanPort: 0, lanHost: "127.0.0.1", name: "zgap-test", system, pollMs: 3_600_000, log, mdns: { interface: "127.0.0.1", bind: "0.0.0.0" }, browseMs: 100 });
  await running.settled();
  const base = `http://127.0.0.1:${running.port}`;
  const api = (route, options = {}) => request(`${base}/${running.urlKey}/${route}`, { ...options, headers: { origin: base, ...options.headers } });
  return { paths, running, api, id: running.id };
}

const historyEntry = (device, at, responseId, cause) => ({ v: HISTORY_VERSION, at, device, session: "s", responseId, model: "claude-opus-5-5", read: 4_000, write: 200_000, input: 4, hit: 1.9, cause, project: "p", push: "off" });

test("the break history sends nothing before a ZGAP login, and afterwards explains unknown breaks with gateway causes", async () => {
  const known = new Map([
    ["msg_switch", event({ accountChanged: true, account: "#9640", prevAccount: "#20f3" })],
    ["msg_tools", event({ prefixChanges: "system.0,tools" })],
    ["msg_expired", event({ accountChanged: true })],
  ]);
  const gateway = await mockGateway({ known });
  gateway.deviceAnswers.push("authorization_pending");
  const server = await serverWith(gateway);
  const { id } = server;
  try {
    appendHistory(server.paths.history, historyEntry(id, "2026-12-11T09:10:00.000Z", "msg_switch", { kind: "unknown" }), id);
    appendHistory(server.paths.history, historyEntry(id, "2026-12-11T09:20:00.000Z", "msg_tools", { kind: "first" }), id);
    appendHistory(server.paths.history, historyEntry(id, "2026-12-11T09:30:00.000Z", "msg_expired", { kind: "expired", gapMs: 7_200_000, lifetimeMs: 3_600_000 }), id);
    appendHistory(server.paths.history, historyEntry(id, "2026-12-11T09:40:00.000Z", "msg_native", { kind: "unknown" }), id);
    const since = "2026-12-11T09:00:00.000Z";

    const before = (await server.api(`api/fleet/history?since=${since}`)).json();
    assert.deepEqual(before.gateway, { mode: "off" });
    assert.ok(before.entries.every((entry) => !("gateway" in entry)));
    assert.deepEqual(gateway.calls, { device: [], token: [], refresh: [], lookup: [] });

    assert.equal((await server.api("api/zgap")).json().state, "off");
    const pending = (await server.api("api/zgap/connect", { method: "POST", body: {} })).json();
    assert.equal(pending.state, "pending");
    await until(async () => (await server.api("api/zgap")).json().state === "connected");

    const after = (await server.api(`api/fleet/history?since=${since}`)).json();
    assert.deepEqual(after.gateway, { mode: "connected" });
    assert.equal(gateway.calls.lookup.length, 1);
    assert.equal(gateway.calls.lookup[0].since, new Date(Date.parse(since) - REQUEST_LEAD_MS).toISOString());
    assert.deepEqual(gateway.calls.lookup[0].responseIds.sort(), ["msg_expired", "msg_native", "msg_switch", "msg_tools"]);
    const byId = new Map(after.entries.map((entry) => [entry.responseId, entry]));
    assert.deepEqual(byId.get("msg_switch").gateway.causes, [{ kind: "account", from: "#20f3", to: "#9640" }]);
    assert.deepEqual(byId.get("msg_tools").gateway.causes, [{ kind: "tools" }]);
    assert.deepEqual(byId.get("msg_expired").gateway.causes, []);
    assert.deepEqual(byId.get("msg_expired").cause, { kind: "expired", gapMs: 7_200_000, lifetimeMs: 3_600_000 });
    assert.equal("gateway" in byId.get("msg_native"), false);
  } finally {
    await server.running.stop();
    gateway.close();
  }
});

test("changing zgap.url disconnects, and no token reaches any API answer or log line", async () => {
  const gateway = await mockGateway({ known: new Map([["msg_a", event({ accountChanged: true })]]) });
  gateway.deviceAnswers.push("drop", "authorization_pending");
  const logs = [];
  const server = await serverWith(gateway, { log: (line) => logs.push(line) });
  const answers = [];
  const call = async (route, options) => {
    const answer = await server.api(route, options);
    answers.push(answer.text);
    return answer;
  };
  try {
    appendHistory(server.paths.history, historyEntry(server.id, "2026-12-11T09:10:00.000Z", "msg_a", { kind: "unknown" }), server.id);
    await call("api/zgap/connect", { method: "POST", body: {} });
    await until(async () => (await call("api/zgap")).json().state === "connected");
    assert.ok(logs.some((line) => line.includes("trying again")), "the dropped poll was logged");
    gateway.access.clear();
    await call("api/fleet/history");
    assert.equal(gateway.calls.refresh.length, 1, "the history call refreshed the token");
    for (const route of ["api/settings", "api/status", "api/fleet", "api/fleet/counts", "api/history", "api/zgap"]) await call(route);

    const moved = await call("api/settings", { method: "PATCH", body: { patch: { zgap: { url: "http://127.0.0.1:9" } } } });
    assert.equal(moved.status, 200);
    assert.deepEqual((await call("api/zgap")).json(), { state: "off", url: "http://127.0.0.1:9" });
    assert.equal(fs.existsSync(server.paths.zgap), false);
    assert.deepEqual((await call("api/fleet/history")).json().gateway, { mode: "off" });

    await call("api/settings", { method: "PATCH", body: { patch: { zgap: { url: gateway.url } } } });
    await call("api/zgap/connect", { method: "POST", body: {} });
    await until(async () => (await call("api/zgap")).json().state === "connected");
    const disconnected = (await call("api/zgap/disconnect", { method: "POST", body: {} })).json();
    assert.equal(disconnected.state, "off");
    assert.equal(fs.existsSync(server.paths.zgap), false);

    assert.ok(answers.length > 10);
    for (const text of [...answers, ...logs]) assert.equal(text.includes(SECRET), false, text);
  } finally {
    await server.running.stop();
    gateway.close();
  }
});

test("a gateway that refuses to start the sign-in gives the reason", async () => {
  const gateway = await mockGateway();
  gateway.server.removeAllListeners("request");
  gateway.server.on("request", (req, res) => {
    res.writeHead(400, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "invalid_client" }));
  });
  const server = await serverWith(gateway);
  try {
    const answer = await server.api("api/zgap/connect", { method: "POST", body: {} });
    assert.equal(answer.status, 502);
    assert.equal(answer.json().code, "zgap.error.connect");
    assert.match(answer.json().error, /HTTP 400 \(invalid_client\)/);
    assert.equal((await server.api("api/zgap")).json().state, "off");
  } finally {
    await server.running.stop();
    gateway.close();
  }
});
