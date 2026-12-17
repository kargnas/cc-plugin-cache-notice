import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import test from "node:test";
import { LANGUAGES } from "../src/i18n.mjs";
import { createLocalServer } from "../src/server/app.mjs";
import { listen, request, tempData, tempDir } from "./helpers.mjs";

function webRoot() {
  const dir = tempDir("cache-notice-web-");
  fs.mkdirSync(path.join(dir, "assets"));
  fs.writeFileSync(path.join(dir, "index.html"), "<h1>page</h1>");
  fs.writeFileSync(path.join(dir, "assets", "index.js"), "console.log(1);");
  return dir;
}

async function serve({ push, status = () => ({ version: "9.9.9" }) } = {}) {
  const paths = tempData();
  const server = createLocalServer({ device: { id: "dev-1", urlKey: "k3y" }, paths, webRoot: webRoot(), status, push, hostname: "laptop.local" });
  const base = await listen(server);
  const origin = base;
  const api = (route, options = {}) => request(`${base}/k3y/${route}`, { ...options, headers: { origin, ...options.headers } });
  return { paths, server, base, origin, api };
}

test("the server answers only under the URL key, for allowed hosts, and serves the page and its files", async () => {
  const { server, base, api } = await serve();
  try {
    assert.equal((await request(`${base}/wrong/api/settings`)).status, 404);
    assert.equal((await request(`${base}/k3y/api/settings`, { headers: { host: "evil.example" } })).status, 403);
    assert.equal((await request(`${base}/k3y/api/settings`, { headers: { host: "example.ts.net:47830" } })).status, 200);
    assert.equal((await request(`${base}/k3y`)).headers.location, "/k3y/");
    assert.equal((await api("")).text, "<h1>page</h1>");
    const script = await api("assets/index.js");
    assert.equal(script.headers["content-type"], "text/javascript; charset=utf-8");
    assert.equal(script.headers["x-frame-options"], "DENY");
    for (const route of ["..%2Fsecret", "assets/..%2F..%2Fsecret", "missing.js", "%E0%A4%A"]) assert.equal((await api(route)).status, 404, route);
    assert.deepEqual((await api("api/status")).json(), { version: "9.9.9" });
  } finally {
    server.close();
  }
});

function rawRequest(base, text) {
  const { port } = new URL(base);
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, "127.0.0.1", () => socket.end(text));
    const chunks = [];
    socket.on("data", (chunk) => chunks.push(chunk));
    socket.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    socket.on("error", reject);
  });
}

test("a request whose path is not a URL gets 400 and the server keeps serving", async () => {
  const { server, base, api } = await serve();
  try {
    const answer = await rawRequest(base, "GET //[ HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n");
    assert.match(answer, /^HTTP\/1\.1 400 /);
    assert.deepEqual((await api("api/status")).json(), { version: "9.9.9" });
  } finally {
    server.close();
  }
});

test("mutating requests need the page origin, and a patch saves only valid known keys", async () => {
  const { paths, server, base, api } = await serve();
  const patch = (body, headers) => api("api/settings", { method: "PATCH", body, headers });
  try {
    assert.equal((await request(`${base}/k3y/api/settings`, { method: "PATCH", body: { patch: { format: "compact" } } })).status, 403, "no Origin");
    assert.equal((await patch({ patch: { format: "compact" } }, { origin: "http://evil.example" })).status, 403);
    assert.equal((await request(`${base}/k3y/api/settings`, { method: "PATCH", headers: { host: "example.ts.net:47830", origin: "https://example.ts.net:47830" }, body: { patch: { format: "compact" } } })).status, 200);
    const saved = await patch({ patch: { breakBelowPercent: 70 } });
    assert.equal(saved.status, 200);
    assert.equal(saved.json().settings.format, "compact");
    assert.equal(JSON.parse(fs.readFileSync(paths.settings, "utf8")).breakBelowPercent, 70);
    const bad = await patch({ patch: { breakBelowPercent: 500 } });
    assert.equal(bad.status, 400);
    assert.equal(bad.json().error, "breakBelowPercent: must be a whole number from 1 to 100");
    const unknown = await patch({ patch: { breakBelowPercent: 60, colour: "red" } });
    assert.equal(unknown.status, 422);
    assert.deepEqual(unknown.json().unknownKeys, ["colour"]);
    assert.equal(JSON.parse(fs.readFileSync(paths.settings, "utf8")).breakBelowPercent, 70, "a rejected patch changes nothing");
    assert.equal((await patch({ patch: { pushFormat: { body: "{line} {hostname}" } } })).json().error, "pushFormat.body: unknown placeholder {hostname}");
    assert.equal((await api("api/settings", { method: "PATCH", body: "{" })).json().error, "The request body is not JSON");
    assert.equal((await api("api/settings", { method: "PATCH", body: "null" })).status, 400);
    assert.equal((await api("api/ntfy-token", { method: "PUT", body: "[]" })).status, 400);
    const { settings, defaults, languages, chips, placeholders, defaultTitle, ntfyTokenSet } = (await api("api/settings")).json();
    assert.equal(settings.breakBelowPercent, 70);
    assert.equal(defaults.ntfyTopic, "");
    assert.deepEqual(languages.map(({ code }) => code), LANGUAGES);
    assert.deepEqual(languages.find(({ code }) => code === "ko"), { code: "ko", name: "한국어" });
    assert.ok(chips.includes("project") && placeholders.includes("statusText"));
    assert.equal(defaultTitle, "Prompt cache broke · {project}");
    assert.equal(ntfyTokenSet, false);
  } finally {
    server.close();
  }
});

test("errors use the saved language", async () => {
  const { server, api } = await serve();
  try {
    assert.equal((await api("api/settings", { method: "PATCH", body: { patch: { language: "ko" } } })).status, 200);
    const bad = await api("api/settings", { method: "PATCH", body: { patch: { breakBelowPercent: 500 } } });
    assert.equal(bad.json().error, "breakBelowPercent: 1~100 사이의 정수여야 합니다");
    const noTopic = await api("api/settings", { method: "PATCH", body: { patch: { pushNotification: "all" } } });
    assert.equal(noTopic.json().error, "푸시 알림을 켜기 전에 ntfy 토픽을 정하세요");
  } finally {
    server.close();
  }
});

test("a test push goes to the saved topic with the saved format, and its failure reason is shown", async () => {
  const pushes = [];
  const push = async (settings, content, token) => {
    if (settings.ntfyTopic === "down") throw new Error("connect ECONNREFUSED");
    pushes.push({ url: `${settings.ntfyServer}/${settings.ntfyTopic}`, content, token });
  };
  const { server, api } = await serve({ push });
  try {
    assert.equal((await api("api/test-push", { method: "POST", body: {} })).json().error, "Set an ntfy topic before you turn on push notifications");
    await api("api/settings", { method: "PATCH", body: { patch: { ntfyTopic: "my-topic", pushFormat: { mode: "template", title: "{statusText} on {host}", body: "{project}: {cause}" } } } });
    await api("api/ntfy-token", { method: "PUT", body: { token: "tk_abc" } });
    assert.deepEqual((await api("api/test-push", { method: "POST", body: {} })).json(), { sent: true, url: "https://ntfy.sh/my-topic" });
    assert.deepEqual(pushes, [{ url: "https://ntfy.sh/my-topic", content: { title: "cache broke on laptop", message: "test push: effort xhigh→high", tags: ["warning"], priority: 3 }, token: "tk_abc" }]);
    await api("api/settings", { method: "PATCH", body: { patch: { ntfyTopic: "down" } } });
    const failed = await api("api/test-push", { method: "POST", body: {} });
    assert.equal(failed.status, 502);
    assert.equal(failed.json().error, "ntfy push failed: connect ECONNREFUSED");
  } finally {
    server.close();
  }
});

test("the ntfy token is stored only in its 0600 file and the API reports only whether it is set", async () => {
  const { paths, server, api } = await serve();
  const putToken = (token) => api("api/ntfy-token", { method: "PUT", body: { token } });
  try {
    assert.deepEqual((await putToken(" tk_secret123 ")).json(), { ntfyTokenSet: true });
    assert.equal(fs.readFileSync(paths.ntfyToken, "utf8"), "tk_secret123\n");
    assert.equal(fs.statSync(paths.ntfyToken).mode & 0o777, 0o600);
    for (const route of ["api/settings", "api/status"]) assert.ok(!(await api(route)).text.includes("tk_secret123"), route);
    assert.equal((await putToken("has space")).status, 400);
    assert.deepEqual((await putToken(null)).json(), { ntfyTokenSet: false });
    assert.equal(fs.existsSync(paths.ntfyToken), false);
  } finally {
    server.close();
  }
});

test("sessions API lists local sessions and validates per-session overrides with origin checks", async () => {
  const { paths, server, base, api } = await serve();
  try {
    const empty = await api("api/sessions");
    assert.equal(empty.status, 200);
    assert.deepEqual(empty.json(), {
      sessions: [],
      defaults: { enabled: true, responseLines: "breaks", notifyOnToolResponses: true, notifyOnFinalResponse: true },
    });

    assert.equal((await request(`${base}/k3y/api/sessions/sess-1`, { method: "PATCH", body: { patch: { responseLines: "off" } } })).status, 403, "no Origin");

    const updated = await api("api/sessions/sess-1", { method: "PATCH", body: { patch: { responseLines: "off", notifyOnToolResponses: false } } });
    assert.equal(updated.status, 200);
    assert.deepEqual(updated.json().session.overrides, { responseLines: "off", notifyOnToolResponses: false });

    const listed = (await api("api/sessions")).json();
    assert.equal(listed.sessions.length, 1);
    assert.equal(listed.sessions[0].id, "sess-1");
    assert.deepEqual(listed.sessions[0].overrides, { responseLines: "off", notifyOnToolResponses: false });

    const unknown = await api("api/sessions/sess-1", { method: "PATCH", body: { patch: { enabled: false } } });
    assert.equal(unknown.status, 422);
    assert.deepEqual(unknown.json().unknownKeys, ["enabled"]);

    const badId = await api("api/sessions/..%2Fbad", { method: "PATCH", body: { patch: { responseLines: "all" } } });
    assert.equal(badId.status, 400);

    const cleared = await api("api/sessions/sess-1", { method: "PATCH", body: { patch: { responseLines: null, notifyOnToolResponses: null } } });
    assert.equal(cleared.status, 200);
    assert.deepEqual(cleared.json().session.overrides, {});
    assert.equal(fs.existsSync(path.join(paths.sessions, "sess-1.overrides.json")), false);
  } finally {
    server.close();
  }
});
