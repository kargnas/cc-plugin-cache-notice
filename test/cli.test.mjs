import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { runCli } from "../src/commands.mjs";
import { readCurrentRoot } from "../src/launchers.mjs";
import { createService } from "../src/service.mjs";
import { startServer } from "../src/server/run.mjs";
import { programWrapperPath, t3Paths } from "../src/t3.mjs";
import { ROOT, fakeRunner, tempData, tempDir } from "./helpers.mjs";

function darwin() {
  const state = { loaded: false };
  const runner = fakeRunner((command, args) => {
    if (args[0] === "print") return { status: state.loaded ? 0 : 113 };
    if (args[0] === "bootstrap") state.loaded = true;
    if (args[0] === "bootout") state.loaded = false;
    return { status: 0 };
  });
  return { state, runner, system: { platform: "darwin", home: tempDir("cache-notice-home-"), env: {}, uid: 501, run: runner.run, wait: () => {}, node: process.execPath } };
}

async function cli(args, options) {
  const lines = [];
  const code = await runCli(args, { root: ROOT, out: (line) => lines.push(line), ...options });
  return { code, lines };
}

async function freePort() {
  const server = http.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

const RESTARTS = "T3 Code restarts the Claude sessions of these instances now. A turn that was running fails with \"The provider event stream closed unexpectedly\"; send a message in that thread to continue it.";
test("dashboard registers the service, waits for the server, prints the address, and opens it", async () => {
  const paths = tempData();
  const { state, system } = darwin();
  const running = await startServer({ paths, root: ROOT, port: 0, system });
  const opened = [];
  try {
    const shown = await cli(["dashboard"], { paths, system, port: running.port, open: (url) => opened.push(url) });
    const url = `http://127.0.0.1:${running.port}/${running.urlKey}/`;
    assert.deepEqual(shown, { code: 0, lines: [`Dashboard: ${url}`] });
    assert.deepEqual(opened, [url]);
    assert.equal(readCurrentRoot(paths), ROOT);
    assert.ok(fs.existsSync(paths.serverLauncher));
    assert.ok(state.loaded);
    assert.deepEqual(await cli(["dashboard", "url"], { paths, system, port: running.port }), { code: 0, lines: [url] });
    assert.deepEqual((await cli(["dashboard", "status"], { paths, system, port: running.port })).lines, [
      "Automatic start: on",
      "Service: registered",
      `Server: running (version ${running.version}, process ${process.pid})`,
      `Address: ${url}`,
    ]);
    const failedOpen = await cli(["dashboard"], { paths, system, port: running.port, open: () => false });
    assert.deepEqual(failedOpen.lines, [`Dashboard: ${url}`, "Could not open a browser. Open the address above yourself."]);
    assert.deepEqual(await cli(["dashboard", "stop"], { paths, system, port: running.port }), { code: 0, lines: ["Stopped the dashboard server. It starts again with the next Claude Code session."] });
    assert.equal(state.loaded, false);
    assert.equal(fs.existsSync(createService({ ...system, paths }).file), false);
  } finally {
    await running.stop();
  }
});

test("dashboard reports a server that does not answer, other platforms, and wrong arguments", async () => {
  const paths = tempData();
  const { system } = darwin();
  const port = await freePort();
  const silent = await cli(["dashboard"], { paths, system, port, waitMs: 300, open: () => assert.fail("nothing to open") });
  assert.deepEqual(silent, { code: 1, lines: [`The dashboard server did not answer within 0.3 seconds. See ${paths.log}.`] });
  assert.deepEqual(await cli(["dashboard", "url"], { paths: tempData(), system, port }), { code: 1, lines: ["The dashboard has no address yet. Run /cache-notice:dashboard to start it."] });
  const emptied = tempData();
  fs.mkdirSync(emptied.data, { recursive: true });
  fs.writeFileSync(emptied.device, "");
  assert.deepEqual(await cli(["dashboard", "url"], { paths: emptied, system, port }), { code: 1, lines: ["The dashboard has no address yet. Run /cache-notice:dashboard to start it."] }, "an unreadable device.json is replaced when the server starts");
  const freebsd = await cli(["dashboard"], { paths, system: { ...system, platform: "freebsd" }, port });
  assert.deepEqual(freebsd, { code: 1, lines: ["The dashboard server runs only on macOS, Linux, and Windows. Chat notices still work on this system."] });
  for (const args of [[], ["dashboard", "start"], ["t3"], ["pair", "now"], ["t3", "status", "extra"]]) assert.equal((await cli(args, { paths, system, port })).code, 2, args.join(" "));
  fs.writeFileSync(paths.settings, JSON.stringify({ server: { autoStart: false }, language: "ko" }));
  assert.deepEqual((await cli(["dashboard", "stop"], { paths, system, port })).lines, ["대시보드 서버를 멈췄습니다. 자동 시작이 꺼져 있으므로 계속 멈춰 있습니다."]);
});

test("pair starts the server if needed and prints this device's code, the same code until it is used, with a hint while the device is hidden", async () => {
  const paths = tempData();
  const { system } = darwin();
  const running = await startServer({ paths, root: ROOT, port: 0, system, name: "studio" });
  try {
    const first = await cli(["pair"], { paths, system, port: running.port });
    assert.equal(first.code, 0);
    const [codeLine, ...rest] = first.lines;
    const code = /^Pairing code for studio: (\d{6})$/.exec(codeLine)?.[1];
    assert.ok(code, codeLine);
    assert.deepEqual(rest, [
      "Enter it on the other device's Devices screen within 5 minutes. It works once.",
      "Other devices cannot reach this one yet. Turn on Tailnet or LAN on the dashboard's Devices screen.",
    ]);
    assert.equal((await cli(["pair"], { paths, system, port: running.port })).lines[0], codeLine);
    fs.writeFileSync(paths.settings, JSON.stringify({ language: "ko" }));
    assert.equal((await cli(["pair"], { paths, system, port: running.port })).lines[0], `studio의 페어링 코드: ${code}`);
  } finally {
    await running.stop();
  }
  assert.deepEqual(await cli(["pair"], { paths, system: { ...system, platform: "freebsd" } }), { code: 1, lines: ["대시보드 서버는 macOS, Linux, Windows에서만 실행됩니다. 채팅 알림은 이 시스템에서도 동작합니다."] });
});

test("t3 uninstall works when the settings file is broken or has stale keys", async () => {
  for (const broken of ["{", JSON.stringify({ staleKey: true, language: "ko" })]) {
    const paths = tempData();
    const { system } = darwin();
    const settingsFile = t3Paths(system.home).settings;
    fs.mkdirSync(path.dirname(settingsFile), { recursive: true });
    fs.writeFileSync(settingsFile, JSON.stringify({ providerInstances: { claude: { driver: "claudeAgent", config: {} } } }));
    assert.equal((await cli(["t3", "install"], { paths, system })).code, 0);
    fs.writeFileSync(paths.settings, broken);
    assert.deepEqual(await cli(["t3", "uninstall"], { paths, system }), { code: 0, lines: ["Restored the Claude binary path for: claude.", RESTARTS] }, broken);
    assert.deepEqual(JSON.parse(fs.readFileSync(settingsFile, "utf8")).providerInstances.claude.config, {});
    assert.equal(fs.existsSync(t3Paths(system.home).wrapper), false);
  }
});

test("t3 install, status, and uninstall report what changed", async () => {
  const paths = tempData();
  const { system } = darwin();
  const settingsFile = t3Paths(system.home).settings;
  assert.deepEqual(await cli(["t3", "install"], { paths, system }), { code: 1, lines: [`T3 Code settings were not found at ${settingsFile}.`] });
  fs.mkdirSync(path.dirname(settingsFile), { recursive: true });
  fs.writeFileSync(settingsFile, JSON.stringify({ providerInstances: {
    claude: { driver: "claudeAgent", config: {} },
    other: { driver: "claudeAgent", config: { binaryPath: "/opt/other" } },
    relative: { driver: "claudeAgent", config: { binaryPath: "bin/claude" } },
  } }));
  const wrapper = t3Paths(system.home).wrapper;
  const otherWrapper = programWrapperPath(t3Paths(system.home), "other");
  assert.deepEqual((await cli(["t3", "install"], { paths, system })).lines, [
    `T3 Code now starts Claude through ${wrapper} for: claude.`,
    `T3 Code now starts Claude through ${otherWrapper} for: other. The wrapper still runs /opt/other.`,
    RESTARTS,
    "Left unchanged because the wrapper cannot run their program: relative.",
  ]);
  assert.equal((await cli(["t3", "install"], { paths, system })).lines[0], "Every Claude instance in T3 Code that can use a wrapper already uses one.");
  assert.deepEqual((await cli(["t3", "status"], { paths, system })).lines, [`Wrapper ${wrapper}: installed`, `✓ T3 “claude”: ${wrapper}`, `✓ T3 “other”: ${otherWrapper}`, "✗ T3 “relative”: bin/claude"]);
  assert.deepEqual((await cli(["t3", "uninstall"], { paths, system })).lines, ["Restored the Claude binary path for: claude, other.", RESTARTS]);
  assert.deepEqual((await cli(["t3", "uninstall"], { paths, system })).lines, ["No Claude instance in T3 Code uses the wrapper."]);
});

test("session shows, sets, and resets per-session chat notice overrides and validates arguments", async () => {
  const paths = tempData();
  const { system } = darwin();
  const run = (args, sessionId = "sess-1") => cli(["session", ...args], { paths, system, sessionId });

  assert.deepEqual(await run([], null), { code: 1, lines: ["Could not find the current session ID. Run /cache-notice:session inside a Claude Code session."] });
  assert.deepEqual(await run([], "${CLAUDE_SESSION_ID}"), { code: 1, lines: ["Could not find the current session ID. Run /cache-notice:session inside a Claude Code session."] });

  assert.deepEqual(await run([]), {
    code: 0,
    lines: [
      "Session: sess-1",
      "Chat line per response: Only when the cache broke (default)",
      "Responses that call tools: On (default)",
      "Final response of a turn: On (default)",
    ],
  });

  assert.deepEqual(await run(["lines", "all", "tools", "off", "final", "off"]), {
    code: 0,
    lines: [
      "Session: sess-1",
      "Chat line per response: Every response (this session)",
      "Responses that call tools: Off (this session)",
      "Final response of a turn: Off (this session)",
    ],
  });

  assert.deepEqual(await run(["lines", "default", "final", "on"]), {
    code: 0,
    lines: [
      "Session: sess-1",
      "Chat line per response: Only when the cache broke (default)",
      "Responses that call tools: Off (this session)",
      "Final response of a turn: On (this session)",
    ],
  });

  assert.deepEqual(await run(["reset"]), {
    code: 0,
    lines: [
      "Session: sess-1",
      "Chat line per response: Only when the cache broke (default)",
      "Responses that call tools: On (default)",
      "Final response of a turn: On (default)",
    ],
  });
  assert.equal(fs.existsSync(path.join(paths.sessions, "sess-1.overrides.json")), false);

  const badOption = await run(["foo", "bar"]);
  assert.equal(badOption.code, 2);
  assert.equal(badOption.lines[0], "Unknown option: foo. Use lines, tools, final, or reset.");

  const badValue = await run(["lines", "loud"]);
  assert.equal(badValue.code, 2);
  assert.equal(badValue.lines[0], "lines: must be one of breaks, all, off, default");

  const missingValue = await run(["tools"]);
  assert.equal(missingValue.code, 2);
  assert.equal(missingValue.lines[0], "tools: must be one of on, off, default");

  fs.mkdirSync(paths.data, { recursive: true });
  fs.writeFileSync(paths.settings, JSON.stringify({ enabled: false, language: "ko" }));
  assert.deepEqual(await run(["lines", "off"]), {
    code: 0,
    lines: [
      "세션: sess-1",
      "응답마다 채팅 줄: 끔 (이 세션)",
      "도구를 호출한 응답: 켬 (기본 설정)",
      "턴의 마지막 응답: 켬 (기본 설정)",
      "알림 표시가 전역으로 꺼져 있습니다. 채팅 줄을 보려면 대시보드에서 켜세요.",
    ],
  });
});
