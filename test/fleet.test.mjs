import assert from "node:assert/strict";
import dgram from "node:dgram";
import fs from "node:fs";
import net from "node:net";
import test from "node:test";
import { appendHistory, HISTORY_VERSION } from "../src/history.mjs";
import { readSessionOverrides, touchSession, writeSessionOverrides } from "../src/sessions.mjs";
import { startServer } from "../src/server/run.mjs";
import { SERVER_PORT } from "../src/service.mjs";
import { ROOT, request, tempData, tempDir } from "./helpers.mjs";

function freeUdpPort() {
  return new Promise((resolve, reject) => {
    const socket = dgram.createSocket("udp4");
    socket.once("error", reject);
    socket.bind(0, "127.0.0.1", () => {
      const { port } = socket.address();
      socket.close(() => resolve(port));
    });
  });
}

const SUFFIX = "example.ts.net";
const tailnetHost = (label) => `${label}.${SUFFIX}`;
const LOOPBACK_MDNS = Object.freeze({ interface: "127.0.0.1", bind: "0.0.0.0", port: await freeUdpPort() });
const MINUTE = 60_000;

function fakeTailscale({ self, peers = [], installed = true, backend = "Running" }) {
  const calls = [];
  const daemon = { backend };
  let serve = {};
  const answer = (args) => {
    const line = args.join(" ");
    if (line === "status --json") {
      const peerMap = Object.fromEntries(peers.map((peer, index) => [`node${index}`, { DNSName: `${peer.host}.`, Online: peer.online }]));
      return { status: 0, stdout: JSON.stringify({ BackendState: daemon.backend, MagicDNSSuffix: SUFFIX, Self: { DNSName: `${tailnetHost(self)}.` }, Peer: peerMap }) };
    }
    if (line === "serve status --json") return { status: 0, stdout: JSON.stringify(serve) };
    if (args[0] === "serve" && args[1] === "--bg") {
      const port = args[2].split("=")[1];
      serve = { TCP: { [port]: { HTTPS: true } }, Web: { [`${tailnetHost(self)}:${port}`]: { Handlers: { "/": { Proxy: args[3] } } } } };
      return { status: 0, stdout: "" };
    }
    if (args[0] === "serve" && args[2] === "off") {
      serve = {};
      return { status: 0, stdout: "" };
    }
    return { status: 1, stdout: "", stderr: `unexpected: ${line}` };
  };
  const run = async (command, args) => {
    if (!installed) return { status: null, stdout: "", stderr: `spawn ${command} ENOENT`, missing: true };
    calls.push(args.join(" "));
    return answer(args);
  };
  return { run, calls, daemon };
}

function fleetFetch(hosts) {
  const asked = [];
  const fetchFn = (url, init) => {
    const target = new URL(url);
    asked.push(target.href);
    if (target.protocol !== "https:") return fetch(url, init);
    const port = hosts.get(target.hostname);
    if (port === undefined) return Promise.reject(new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } }));
    return fetch(`http://127.0.0.1:${port}${target.pathname}${target.search}`, init);
  };
  return { fetch: fetchFn, asked };
}

async function device(label, { settings, tailnet = {}, hosts = new Map(), now, fetch: fetchFn } = {}) {
  const paths = tempData();
  fs.mkdirSync(paths.data, { recursive: true });
  if (settings) fs.writeFileSync(paths.settings, JSON.stringify(settings));
  const tailscale = fakeTailscale({ self: label, ...tailnet });
  const network = fleetFetch(hosts);
  const logs = [];
  const system = { platform: "darwin", home: tempDir("cache-notice-home-"), env: {}, uid: 501, run: tailscale.run, wait: () => {} };
  const running = await startServer({ paths, root: ROOT, port: 0, lanPort: 0, lanHost: "127.0.0.1", name: label, system, fetch: fetchFn ?? network.fetch, mdns: LOOPBACK_MDNS, browseMs: 400, pollMs: 3_600_000, now, log: (line) => logs.push(line) });
  await running.settled();
  hosts.set(tailnetHost(label), running.port);
  const base = `http://127.0.0.1:${running.port}`;
  const api = (route, options = {}) => request(`${base}/${running.urlKey}/${route}`, { ...options, headers: { origin: base, ...options.headers } });
  return { label, id: running.id, paths, running, tailscale, network, base, api, logs };
}

const stopAll = (...devices) => Promise.all(devices.map((one) => one.running.stop()));

const fleetRow = async (from, to) => (await from.api("api/fleet/discover", { method: "POST", body: {} })).json().devices.find((row) => row.id === to.id);

async function pairWith(from, to) {
  const { code } = (await to.api("api/pairing-code", { method: "POST", body: {} })).json();
  await fleetRow(from, to);
  return from.api("api/fleet/pair", { method: "POST", body: { id: to.id, code } });
}

const readPeers = (one) => JSON.parse(fs.readFileSync(one.paths.peers, "utf8"));

const peerCall = (target, route, { as, token, method = "GET", body, headers = {} }) =>
  request(`${target.base}/peer/v1/${route}`, {
    method,
    body,
    headers: { authorization: `Bearer ${token}`, "x-cache-notice-device": as.id, ...(body === undefined ? {} : { "content-type": "application/json" }), ...headers },
  });

function refused(port) {
  return new Promise((resolve) => {
    const socket = net.connect(port, "127.0.0.1");
    socket.once("connect", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", (error) => resolve(error.code === "ECONNREFUSED"));
  });
}

test("tailnet discovery probes the online peers of this tailnet, finds the devices that run cache-notice, and reports a missing tailscale", async () => {
  const hosts = new Map();
  const peers = [
    { host: tailnetHost("b"), online: true },
    { host: tailnetHost("printer"), online: true },
    { host: tailnetHost("sleeping"), online: false },
    { host: "shared.other-tailnet.example.com", online: true },
  ];
  const b = await device("b", { hosts });
  const a = await device("a", { hosts, tailnet: { peers } });
  const lonely = await device("lonely", { tailnet: { installed: false } });
  try {
    const fleet = (await a.api("api/fleet")).json();
    const row = fleet.devices.find(({ id }) => id === b.id);
    assert.deepEqual(row, { id: b.id, name: "b", self: false, routes: { tailnet: `https://${tailnetHost("b")}:${SERVER_PORT}` }, route: "tailnet", version: b.running.version, protocol: 1, paired: false, pairedAt: null, reachable: true, lastSeen: row.lastSeen });
    assert.equal(fleet.devices[0].id, a.id);
    assert.equal(fleet.devices[0].self, true);
    assert.deepEqual(fleet.sources.tailnet, { available: true });
    const probed = a.network.asked.filter((url) => url.startsWith("https:")).sort();
    assert.deepEqual(probed, [`https://${tailnetHost("b")}:${SERVER_PORT}/peer/v1/hello`, `https://${tailnetHost("printer")}:${SERVER_PORT}/peer/v1/hello`]);
    assert.deepEqual((await lonely.api("api/fleet")).json().sources.tailnet, { available: false, reason: "missing", message: "Tailscale is not installed." });
    const asked = a.network.asked.length;
    await a.api("api/fleet");
    assert.equal(a.network.asked.length, asked, "a second look within 30 s uses the cached discovery");
  } finally {
    await stopAll(a, b, lonely);
  }
});

test("tailnet probes run at most 8 at a time and give up on a silent device after 1.5 s", async () => {
  const peers = Array.from({ length: 9 }, (_, index) => ({ host: tailnetHost(`silent-${index}`), online: true }));
  let inFlight = 0;
  let most = 0;
  const started = [];
  const hang = (url, init) =>
    new Promise((resolve, reject) => {
      if (!url.startsWith("https:")) return resolve(fetch(url, init));
      started.push(Date.now());
      inFlight += 1;
      most = Math.max(most, inFlight);
      init.signal.addEventListener("abort", () => {
        inFlight -= 1;
        reject(init.signal.reason);
      });
    });
  const a = await device("prober", { tailnet: { peers }, fetch: hang });
  try {
    const fleet = (await a.api("api/fleet")).json();
    assert.equal(fleet.devices.length, 1);
    assert.equal(started.length, 9);
    assert.equal(most, 8);
    const waited = started[8] - started[0];
    assert.ok(waited >= 1_400 && waited < 3_000, `the ninth probe waited ${waited} ms for a slot`);
  } finally {
    await stopAll(a);
  }
});

test("LAN discovery finds a device over loopback mDNS, and turning LAN exposure off closes its port", async () => {
  const b = await device("lan-b", { settings: { server: { lan: true } } });
  const a = await device("lan-a", { tailnet: { installed: false } });
  try {
    const lanUrl = (await b.api("api/fleet")).json().devices[0].routes.lan;
    assert.match(lanUrl, /^http:\/\/127\.0\.0\.1:\d+$/);
    const row = await fleetRow(a, b);
    assert.deepEqual(row.routes, { lan: lanUrl });
    assert.equal(row.route, "lan");
    const lanPort = Number(new URL(lanUrl).port);
    assert.equal((await request(`${lanUrl}/peer/v1/hello`)).status, 200);
    assert.equal((await request(`${lanUrl}/${b.running.urlKey}/api/settings`)).status, 404, "the LAN port serves only the peer API");

    assert.equal((await b.api("api/settings", { method: "PATCH", body: { patch: { server: { lan: false } } } })).status, 200);
    await b.running.settled();
    assert.equal(await refused(lanPort), true);
    assert.equal((await b.api("api/fleet")).json().exposure.lan.active, false);
  } finally {
    await stopAll(a, b);
  }
});

test("tailnet exposure adds and removes this device's tailscale serve entry once, and a fresh device runs no tailscale command", async () => {
  const fresh = await device("fresh");
  const a = await device("expose");
  try {
    assert.deepEqual(fresh.tailscale.calls, []);
    const port = a.running.port;
    await a.api("api/settings", { method: "PATCH", body: { patch: { server: { tailnet: true } } } });
    await a.running.settled();
    assert.deepEqual(a.tailscale.calls, ["status --json", "serve status --json", `serve --bg --https=${port} http://127.0.0.1:${port}`]);
    const fleet = (await a.api("api/fleet")).json();
    assert.deepEqual(fleet.devices[0].routes, { tailnet: `https://${tailnetHost("expose")}:${port}` });
    assert.deepEqual(fleet.exposure.tailnet, { enabled: true, active: true, url: `https://${tailnetHost("expose")}:${port}`, error: null });

    a.tailscale.calls.length = 0;
    await a.api("api/settings", { method: "PATCH", body: { patch: { format: "compact" } } });
    await a.running.settled();
    assert.ok(!a.tailscale.calls.some((call) => call.startsWith("serve --bg")), "an entry that is already there is not added again");

    a.tailscale.calls.length = 0;
    await a.api("api/settings", { method: "PATCH", body: { patch: { server: { tailnet: false } } } });
    await a.running.settled();
    assert.deepEqual(a.tailscale.calls, ["serve status --json", `serve --https=${port} off`]);
    assert.equal(fs.existsSync(a.paths.tailnetServe), false);
  } finally {
    await stopAll(fresh, a);
  }
});

test("each exposure change writes one log line, the start apply is bracketed, and a reconcile that changes nothing writes none", async () => {
  const a = await device("logged", { settings: { server: { tailnet: true } }, tailnet: { backend: "Stopped" } });
  const exposureLines = () => a.logs.filter((line) => line.includes("exposure"));
  const save = async (patch) => {
    assert.equal((await a.api("api/settings", { method: "PATCH", body: { patch } })).status, 200);
    await a.running.settled();
  };
  const port = a.running.port;
  try {
    assert.deepEqual(exposureLines(), [
      "cache-notice network exposure: applying the saved settings at start (tailnet on, LAN off)",
      "cache-notice lan exposure: off",
      "cache-notice tailnet exposure: failed, tailscale is stopped: Stopped",
      "cache-notice network exposure: finished applying the saved settings at start",
    ]);
    a.logs.length = 0;
    await save({ format: "compact" });
    assert.deepEqual(exposureLines(), [], "the same failure is not logged again");

    a.tailscale.daemon.backend = "Running";
    await save({ format: "detailed" });
    await save({ format: "compact" });
    assert.deepEqual(exposureLines(), [`cache-notice tailnet exposure: applied, tailscale serve for port ${port}`]);

    a.logs.length = 0;
    await save({ server: { tailnet: false, lan: true } });
    await save({ format: "detailed" });
    assert.equal(exposureLines().length, 2, exposureLines().join("\n"));
    assert.match(exposureLines()[0], /^cache-notice lan exposure: applied, listening on 127\.0\.0\.1:\d+$/);
    assert.equal(exposureLines()[1], `cache-notice tailnet exposure: removed, tailscale serve for port ${port} is off`);
  } finally {
    await stopAll(a);
  }
});

test("pairing accepts the right code once, locks after 5 wrong codes, and refuses an expired code", async () => {
  const hosts = new Map();
  let clock = Date.parse("2026-12-11T09:00:00Z");
  const b = await device("pair-b", { hosts, now: () => clock });
  const a = await device("pair-a", { hosts, tailnet: { peers: [{ host: tailnetHost("pair-b"), online: true }] } });
  const pair = (code) => a.api("api/fleet/pair", { method: "POST", body: { id: b.id, code } });
  try {
    const { code, expiresAt, name, exposed } = (await b.api("api/pairing-code", { method: "POST", body: {} })).json();
    assert.match(code, /^\d{6}$/);
    assert.equal(expiresAt, "2026-12-11T09:05:00.000Z");
    assert.deepEqual({ name, exposed }, { name: "pair-b", exposed: false });
    assert.equal((await b.api("api/pairing-code", { method: "POST", body: {} })).json().code, code, "the active code is shown again");
    const wrong = code === "000000" ? "111111" : "000000";
    await fleetRow(a, b);
    for (let left = 4; left >= 1; left -= 1) {
      const answer = await pair(wrong);
      assert.equal(answer.status, 409);
      assert.equal(answer.json().error, `pair-b refused the request: Wrong pairing code. Attempts left: ${left}.`);
    }
    assert.equal((await pair(wrong)).json().error, "pair-b refused the request: Too many wrong codes, so that code no longer works. Show a new one on that device.");
    assert.equal((await pair(code)).json().error, "pair-b refused the request: That device has no active pairing code. Show a new one on that device.");
    assert.equal((await pair("12345")).json().error, "code: enter the 6-digit code shown on the other device");

    const second = (await b.api("api/pairing-code", { method: "POST", body: {} })).json().code;
    clock += 5 * MINUTE;
    assert.equal((await pair(second)).json().code, "fleet.error.peer");
    assert.match((await pair(second)).json().error, /no active pairing code/);

    const third = (await b.api("api/pairing-code", { method: "POST", body: {} })).json().code;
    const paired = await pair(third);
    assert.equal(paired.status, 200);
    assert.equal(paired.json().device.paired, true);
    assert.match((await pair(third)).json().error, /no active pairing code/, "a code works once");
    const [onA] = readPeers(a);
    const [onB] = readPeers(b);
    assert.equal(onA.token, onB.token);
    assert.deepEqual([onA.id, onB.id, onB.name], [b.id, a.id, "pair-a"]);
    assert.equal(fs.statSync(a.paths.peers).mode & 0o777, 0o600);
  } finally {
    await stopAll(a, b);
  }
});

test("apply changes this device and a paired device in one request, and both reject unknown keys with their names", async () => {
  const hosts = new Map();
  const b = await device("apply-b", { hosts });
  const a = await device("apply-a", { hosts, tailnet: { peers: [{ host: tailnetHost("apply-b"), online: true }] } });
  const apply = (targets, patch) => a.api("api/fleet/apply", { method: "POST", body: { targets, patch } });
  try {
    assert.equal((await pairWith(a, b)).status, 200);
    const done = (await apply(["self", b.id], { format: "compact", breakBelowPercent: 70 })).json().results;
    assert.deepEqual(done.map(({ id, result }) => [id, result]), [[a.id, "ok"], [b.id, "ok"]]);
    assert.equal((await a.api("api/settings")).json().settings.format, "compact");
    assert.equal((await b.api("api/settings")).json().settings.breakBelowPercent, 70);
    const remote = (await a.api(`api/fleet/peers/${b.id}/settings`)).json();
    assert.equal(remote.settings.format, "compact");
    assert.equal(remote.protocol, 1);
    assert.ok(remote.keys.includes("pushFormat"));

    const rejected = (await apply(["self", b.id, "not-a-device"], { colour: "red", format: "detailed" })).json().results;
    assert.deepEqual(
      rejected.map(({ id, result, reason, unknownKeys }) => ({ id, result, reason, unknownKeys })),
      [
        { id: a.id, result: "rejected", reason: "Unknown settings: colour", unknownKeys: ["colour"] },
        { id: b.id, result: "rejected", reason: "Unknown settings: colour", unknownKeys: ["colour"] },
        { id: "not-a-device", result: "rejected", reason: "That device is not paired with this one.", unknownKeys: undefined },
      ],
    );
    assert.equal((await b.api("api/settings")).json().settings.format, "compact", "a rejected patch changes nothing");
    const tokenPatch = await a.api(`api/fleet/peers/${b.id}/settings`, { method: "PATCH", body: { patch: { ntfyToken: "tk_x" } } });
    assert.equal(tokenPatch.status, 422);
    assert.deepEqual(tokenPatch.json().unknownKeys, ["ntfyToken"]);
    await b.api("api/settings", { method: "PATCH", body: { patch: { language: "ko" } } });
    const bad = (await apply([b.id], { breakBelowPercent: 500 })).json().results[0];
    assert.equal(bad.reason, "breakBelowPercent: must be a whole number from 1 to 100", "the reason is in the language of the device that asked");
    assert.equal((await a.api("api/fleet/apply", { method: "POST", body: { targets: [], patch: {} } })).status, 400);
  } finally {
    await stopAll(a, b);
  }
});

test("no endpoint gives a peer the ntfy token or a pairing token, hello returns identity only, and browsers cannot call the peer API", async () => {
  const hosts = new Map();
  const b = await device("secret-b", { hosts });
  const a = await device("secret-a", { hosts, tailnet: { peers: [{ host: tailnetHost("secret-b"), online: true }] } });
  try {
    await b.api("api/ntfy-token", { method: "PUT", body: { token: "tk_marker_secret" } });
    await pairWith(a, b);
    const [{ token }] = readPeers(a);
    const hello = (await request(`${b.base}/peer/v1/hello`)).json();
    assert.deepEqual(Object.keys(hello).sort(), ["app", "id", "name", "protocol", "version"]);
    assert.deepEqual(hello, { app: "cache-notice", version: b.running.version, protocol: 1, id: b.id, name: "secret-b" });
    const texts = [
      ...(await Promise.all(["hello", "settings", "history", "counts", "status", "sessions"].map((route) => peerCall(b, route, { as: a, token })))).map(({ text }) => text),
      ...(await Promise.all(["api/fleet", `api/fleet/peers/${b.id}/settings`, `api/fleet/peers/${b.id}/status`, "api/fleet/history", "api/fleet/counts", "api/fleet/sessions", "api/settings"].map((route) => a.api(route)))).map(({ text }) => text),
    ];
    assert.equal(JSON.parse(texts[1]).ntfyTokenSet, true);
    for (const text of texts) {
      assert.ok(!text.includes("tk_marker_secret"), text);
      assert.ok(!text.includes(token), text);
    }
    assert.equal((await peerCall(b, "settings", { as: a, token: "x".repeat(43) })).status, 401);
    assert.equal((await peerCall(b, "settings", { as: b, token })).status, 401, "the token belongs to one device ID");
    assert.equal((await peerCall(b, "status", { as: a, token: "x".repeat(43) })).status, 401);
    assert.equal((await peerCall(b, "sessions", { as: a, token: "x".repeat(43) })).status, 401);
    assert.equal((await peerCall(b, "settings", { as: a, token, headers: { origin: "http://evil.example" } })).status, 403);
    assert.equal((await peerCall(b, "sessions", { as: a, token, headers: { origin: "http://evil.example" } })).status, 403);
    assert.equal((await peerCall(b, "sessions/sess-1", { as: a, token, method: "PATCH", body: { patch: { responseLines: "off" } }, headers: { origin: "http://evil.example" } })).status, 403);
    assert.equal((await peerCall(b, "settings", { as: a, token, method: "PATCH", body: "{}", headers: { "content-type": "text/plain" } })).status, 415);
  } finally {
    await stopAll(a, b);
  }
});

test("the dashboard reads the install status of a paired device, and names a device too old to report it", async () => {
  const hosts = new Map();
  const network = fleetFetch(hosts);
  let older = false;
  const fetchFn = (url, init) => (older && new URL(url).pathname === "/peer/v1/status" ? Promise.resolve(Response.json({ error: "not found" }, { status: 404 })) : network.fetch(url, init));
  const b = await device("status-b", { hosts });
  const a = await device("status-a", { hosts, fetch: fetchFn, tailnet: { peers: [{ host: tailnetHost("status-b"), online: true }] } });
  try {
    assert.equal((await pairWith(a, b)).status, 200);
    const own = (await b.api("api/status")).json();
    assert.equal(own.version, b.running.version);
    assert.deepEqual((await a.api(`api/fleet/peers/${b.id}/status`)).json(), own);

    older = true;
    const outdated = await a.api(`api/fleet/peers/${b.id}/status`);
    assert.equal(outdated.status, 409);
    assert.deepEqual([outdated.json().code, outdated.json().error], ["fleet.error.noStatus", "status-b runs an older cache-notice that does not report its install status. Update cache-notice there."]);
    assert.equal((await a.api("api/fleet/peers/not-a-device/status")).status, 404);
  } finally {
    await stopAll(a, b);
  }
});

test("history and counts merge this device and every reachable paired device, and list the unreachable ones", async () => {
  const hosts = new Map();
  const b = await device("hist-b", { hosts });
  const c = await device("hist-c", { hosts });
  const peers = [{ host: tailnetHost("hist-b"), online: true }, { host: tailnetHost("hist-c"), online: true }];
  const a = await device("hist-a", { hosts, tailnet: { peers } });
  const entry = (deviceId, at, cause) => ({ v: HISTORY_VERSION, at, device: deviceId, session: "s", responseId: `msg_${at}`, model: "claude-opus-5-5", read: 4_000, write: 200_000, input: 4, hit: 1.9, cause, project: "p", push: "off" });
  try {
    appendHistory(a.paths.history, entry(a.id, "2026-12-11T08:00:00.000Z", { kind: "first" }), a.id);
    appendHistory(a.paths.history, entry(a.id, "2026-12-11T10:00:00.000Z", { kind: "compaction" }), a.id);
    appendHistory(b.paths.history, entry(b.id, "2026-12-11T09:30:00.000Z", { kind: "tools", added: ["SendMessage"], removed: [] }), b.id);
    appendHistory(b.paths.history, entry(b.id, "2026-12-11T09:40:00.000Z", { kind: "newer-cause" }), b.id);
    fs.writeFileSync(a.paths.counts, JSON.stringify({ "2026-12-11T08": { responses: 4, breaks: 1 }, "2026-12-11T10": { responses: 2, breaks: 1 } }));
    fs.writeFileSync(b.paths.counts, JSON.stringify({ "2026-12-11T09": { responses: 5, breaks: 2 }, "2026-12-11T10": { responses: 1, breaks: 0 } }));
    assert.equal((await pairWith(a, b)).status, 200);
    assert.equal((await pairWith(a, c)).status, 200);
    await c.running.stop();

    const since = encodeURIComponent("2026-12-11T09:00:00Z");
    const history = (await a.api(`api/fleet/history?since=${since}`)).json();
    assert.deepEqual(
      history.entries.map(({ at, device: id, deviceName, causeText }) => [at, id, deviceName, causeText]),
      [
        ["2026-12-11T10:00:00.000Z", a.id, "hist-a", "conversation compacted"],
        ["2026-12-11T09:40:00.000Z", b.id, "hist-b", "cause unknown"],
        ["2026-12-11T09:30:00.000Z", b.id, "hist-b", "tools +SendMessage"],
      ],
    );
    assert.deepEqual(history.devices, [
      { id: a.id, name: "hist-a", self: true, entries: 1, recordedFrom: "2026-12-11T08:00:00.000Z" },
      { id: b.id, name: "hist-b", self: false, entries: 2, recordedFrom: "2026-12-11T09:30:00.000Z" },
    ]);
    assert.deepEqual(history.unreachable.map(({ id, name }) => [id, name]), [[c.id, "hist-c"]]);
    assert.ok(history.unreachable[0].reason);

    const counts = (await a.api(`api/fleet/counts?since=${since}`)).json();
    assert.deepEqual(counts.total, { "2026-12-11T09": { responses: 5, breaks: 2 }, "2026-12-11T10": { responses: 3, breaks: 1 } });
    assert.deepEqual(counts.devices.map(({ name, countedFrom }) => [name, countedFrom]), [["hist-a", "2026-12-11T08"], ["hist-b", "2026-12-11T09"]]);
    assert.deepEqual(counts.devices[0].counts, { "2026-12-11T10": { responses: 2, breaks: 1 } });
    assert.deepEqual(counts.unreachable.map(({ id }) => id), [c.id]);
    assert.equal((await a.api("api/fleet/history?since=yesterday")).status, 400);
  } finally {
    await stopAll(a, b, c);
  }
});

test("either side can unpair, and a device that cannot be reached is still forgotten here", async () => {
  const hosts = new Map();
  const b = await device("unpair-b", { hosts, tailnet: { peers: [{ host: tailnetHost("unpair-a"), online: true }] } });
  const a = await device("unpair-a", { hosts, tailnet: { peers: [{ host: tailnetHost("unpair-b"), online: true }] } });
  try {
    await pairWith(a, b);
    assert.deepEqual((await a.api(`api/fleet/peers/${b.id}`, { method: "DELETE" })).json(), { removed: true, peer: "ok" });
    assert.deepEqual([readPeers(a), readPeers(b)], [[], []]);

    await pairWith(a, b);
    assert.deepEqual((await b.api(`api/fleet/peers/${a.id}`, { method: "DELETE" })).json(), { removed: true, peer: "ok" });
    assert.deepEqual([readPeers(a), readPeers(b)], [[], []]);
    assert.equal((await a.api(`api/fleet/peers/${b.id}`, { method: "DELETE" })).status, 404);

    await pairWith(a, b);
    await b.running.stop();
    const gone = (await a.api(`api/fleet/peers/${b.id}`, { method: "DELETE" })).json();
    assert.equal(gone.peer, "unreachable");
    assert.deepEqual(readPeers(a), []);
  } finally {
    await stopAll(a, b);
  }
});

test("sessions merge this device and every paired device, support scope filtering and remote override edits, and handle older or unreachable peers", async () => {
  const hosts = new Map();
  const network = fleetFetch(hosts);
  let older = false;
  const fetchFn = (url, init) => {
    const pathname = new URL(url).pathname;
    if (older && (pathname === "/peer/v1/sessions" || pathname.startsWith("/peer/v1/sessions/"))) {
      return Promise.resolve(Response.json({ error: "not found" }, { status: 404 }));
    }
    return network.fetch(url, init);
  };
  const now = () => Date.parse("2026-12-17T12:00:00.000Z");
  const b = await device("sess-b", { hosts, now, settings: { enabled: false, responseLines: "all", notifyOnToolResponses: false } });
  const c = await device("sess-c", { hosts, now });
  const a = await device("sess-a", {
    hosts,
    now,
    fetch: fetchFn,
    settings: { enabled: true, responseLines: "breaks" },
    tailnet: { peers: [{ host: tailnetHost("sess-b"), online: true }, { host: tailnetHost("sess-c"), online: true }] },
  });
  try {
    touchSession(a.paths.sessions, { sessionId: "a-old", cwd: "/tmp/alpha", gitBranch: "main", model: "claude-opus-5-5", at: Date.parse("2026-12-17T10:00:00.000Z") }, { now });
    touchSession(b.paths.sessions, { sessionId: "b-new", cwd: "/tmp/beta", gitBranch: "feat/remote", model: "claude-sonnet-5-5", at: Date.parse("2026-12-17T11:30:00.000Z") }, { now });
    writeSessionOverrides(b.paths.sessions, "b-new", { responseLines: "off" }, { now });

    assert.equal((await pairWith(a, b)).status, 200);
    assert.equal((await pairWith(a, c)).status, 200);
    await c.running.stop();

    const all = (await a.api("api/fleet/sessions")).json();
    assert.deepEqual(
      all.sessions.map(({ id, device: dev, deviceName, self, project, overrides }) => ({ id, device: dev, deviceName, self, project, overrides })),
      [
        { id: "b-new", device: b.id, deviceName: "sess-b", self: false, project: "beta", overrides: { responseLines: "off" } },
        { id: "a-old", device: a.id, deviceName: "sess-a", self: true, project: "alpha", overrides: {} },
      ],
    );
    assert.deepEqual(all.devices, [
      { id: a.id, name: "sess-a", self: true, sessions: 1, defaults: { enabled: true, responseLines: "breaks", notifyOnToolResponses: true, notifyOnFinalResponse: true } },
      { id: b.id, name: "sess-b", self: false, sessions: 1, defaults: { enabled: false, responseLines: "all", notifyOnToolResponses: false, notifyOnFinalResponse: true } },
    ]);
    assert.deepEqual(all.unreachable.map(({ id, name }) => [id, name]), [[c.id, "sess-c"]]);
    assert.ok(all.unreachable[0].reason);

    const onlySelf = (await a.api("api/fleet/sessions?device=self")).json();
    assert.deepEqual(onlySelf.sessions.map(({ id }) => id), ["a-old"]);
    assert.deepEqual(onlySelf.unreachable, []);

    const onlyB = (await a.api(`api/fleet/sessions?device=${b.id}`)).json();
    assert.deepEqual(onlyB.sessions.map(({ id }) => id), ["b-new"]);
    assert.deepEqual(onlyB.unreachable, []);

    const onlyC = (await a.api(`api/fleet/sessions?device=${c.id}`)).json();
    assert.deepEqual(onlyC.sessions, []);
    assert.deepEqual(onlyC.devices, []);
    assert.deepEqual(onlyC.unreachable.map(({ id }) => id), [c.id]);

    assert.equal((await a.api("api/fleet/sessions?device=not-a-device")).status, 404);

    assert.equal((await request(`${a.base}/${a.running.urlKey}/api/fleet/sessions/${b.id}/b-new`, { method: "PATCH", body: { patch: { responseLines: "all" } } })).status, 403, "no Origin");

    const patchSelf = await a.api("api/fleet/sessions/self/a-old", { method: "PATCH", body: { patch: { notifyOnFinalResponse: false } } });
    assert.equal(patchSelf.status, 200);
    assert.deepEqual(patchSelf.json().session.overrides, { notifyOnFinalResponse: false });
    assert.equal(patchSelf.json().session.self, true);
    assert.deepEqual(readSessionOverrides(a.paths.sessions, "a-old"), { notifyOnFinalResponse: false });

    const patchRemote = await a.api(`api/fleet/sessions/${b.id}/b-new`, { method: "PATCH", body: { patch: { responseLines: "all", notifyOnToolResponses: true } } });
    assert.equal(patchRemote.status, 200);
    assert.deepEqual(patchRemote.json().session.overrides, { responseLines: "all", notifyOnToolResponses: true });
    assert.equal(patchRemote.json().session.device, b.id);
    assert.equal(patchRemote.json().session.self, false);
    assert.deepEqual(readSessionOverrides(b.paths.sessions, "b-new"), { responseLines: "all", notifyOnToolResponses: true });

    const unknown = await a.api(`api/fleet/sessions/${b.id}/b-new`, { method: "PATCH", body: { patch: { enabled: false } } });
    assert.equal(unknown.status, 422);
    assert.deepEqual(unknown.json().unknownKeys, ["enabled"]);

    const badId = await a.api(`api/fleet/sessions/${b.id}/..%2Fsettings`, { method: "PATCH", body: { patch: { responseLines: "all" } } });
    assert.equal(badId.status, 400);

    const cleared = await a.api(`api/fleet/sessions/${b.id}/b-new`, { method: "PATCH", body: { patch: { responseLines: null, notifyOnToolResponses: null } } });
    assert.equal(cleared.status, 200);
    assert.deepEqual(cleared.json().session.overrides, {});
    assert.deepEqual(readSessionOverrides(b.paths.sessions, "b-new"), {});

    const gonePatch = await a.api(`api/fleet/sessions/${c.id}/c-1`, { method: "PATCH", body: { patch: { responseLines: "off" } } });
    assert.equal(gonePatch.status, 502);

    older = true;
    const oldList = (await a.api(`api/fleet/sessions?device=${b.id}`)).json();
    assert.deepEqual(oldList.devices, []);
    assert.deepEqual(oldList.unreachable, [{ id: b.id, name: "sess-b", reason: "runs an older cache-notice that does not share sessions" }]);
    const oldPatch = await a.api(`api/fleet/sessions/${b.id}/b-new`, { method: "PATCH", body: { patch: { responseLines: "off" } } });
    assert.equal(oldPatch.status, 409);
    assert.deepEqual([oldPatch.json().code, oldPatch.json().error], ["fleet.error.noSessions", "sess-b runs an older cache-notice that does not share sessions. Update cache-notice there."]);
  } finally {
    await stopAll(a, b, c);
  }
});
