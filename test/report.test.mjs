import assert from "node:assert/strict";
import test from "node:test";
import { translator } from "../src/i18n.mjs";
import { causeTable, describeBreak, deviceTable, gatewayFacts, gatewayLine, hiddenKinds, hourGrid, periodSteps, recordedSince, reportTotals, toggleHidden, uncoveredText, versionBadges, versionMarkers, versionsText } from "../web/src/report.mjs";

const t = translator("en");
const entry = (cause, gateway) => ({ at: "2026-12-11T04:27:26.000Z", device: "d", responseId: "msg_1", write: 192_635, cause, ...(gateway ? { gateway } : {}) });
const gateway = (causes, extra = {}) => ({ accountChanged: false, causes, responseModel: "claude-opus-5-5", cacheTtl: "5m", ...extra });

test("a local cause wins over the gateway, and names what changed", () => {
  const row = describeBreak(entry({ kind: "tools", added: ["SendMessage"], removed: ["Old"] }, gateway([{ kind: "account", from: "#20f3", to: "#9640" }])), t);
  assert.deepEqual({ kind: row.kind, source: row.source, label: row.label, change: row.change }, { kind: "tools", source: "local", label: "Tools changed", change: "+SendMessage −Old" });
  assert.equal(describeBreak(entry({ kind: "model", from: "claude-haiku-5-5", to: "claude-opus-5-5" }), t).change, "haiku-5-5 → opus-5-5");
  assert.equal(describeBreak(entry({ kind: "expired", gapMs: 750_000, lifetimeMs: 300_000 }), t).change, "12m 30s > 5m");
});

test("gateway causes explain only unknown and first breaks, and are marked as coming from the gateway", () => {
  const account = describeBreak(entry({ kind: "unknown" }, gateway([{ kind: "account", from: "#20f3", to: "#9640" }], { accountChanged: true, prevAccount: "#20f3", account: "#9640" })), t);
  assert.deepEqual({ kind: account.kind, source: account.source, label: account.label, change: account.change }, { kind: "account", source: "gateway", label: "Account changed", change: "#20f3 → #9640" });
  const several = describeBreak(entry({ kind: "first" }, gateway([{ kind: "system" }, { kind: "effort", from: "xhigh", to: "high" }])), t);
  assert.deepEqual({ kind: several.kind, label: several.label, change: several.change }, { kind: "system", label: "System prompt changed, Effort changed", change: "xhigh → high" });
  const nothing = describeBreak(entry({ kind: "unknown" }, gateway([])), t);
  assert.deepEqual({ kind: nothing.kind, source: nothing.source, label: nothing.label }, { kind: "unknown", source: "local", label: "Cause unknown" });
});

test("a cause kind this version does not know reads as unknown", () => {
  assert.equal(describeBreak(entry({ kind: "from-a-newer-peer" }), t).kind, "unknown");
  assert.equal(describeBreak(entry({ kind: "unknown" }, gateway([{ kind: "from-a-newer-gateway" }])), t).kind, "unknown");
});

test("every gateway mode becomes one line, off and error link to the ZGAP panel, and an unknown mode shows none", () => {
  assert.deepEqual(gatewayLine({ mode: "connected" }, t), { tone: "live", action: null, text: "ZGAP: connected · causes from the transcripts and the gateway" });
  assert.deepEqual(gatewayLine({ mode: "off" }, t), { tone: "neutral", action: "connect", text: "ZGAP: off · causes from the transcripts only" });
  assert.deepEqual(gatewayLine({ mode: "unreachable", reason: "no answer in 5 s" }, t), { tone: "warning", action: null, text: "ZGAP: unreachable · causes from the transcripts only · no answer in 5 s" });
  assert.deepEqual(gatewayLine({ mode: "error", reason: "the ZGAP sign-in has expired. Connect again." }, t), { tone: "warning", action: "settings", text: "ZGAP: error · causes from the transcripts only · the ZGAP sign-in has expired. Connect again." });
  assert.equal(gatewayLine(undefined, t), null);
  assert.equal(gatewayLine({ mode: "from-a-newer-server" }, t), null);
});

test("gateway facts list the model, the cache lifetime, and the account change", () => {
  assert.deepEqual(gatewayFacts(gateway([], { accountChanged: true, prevAccount: "#20f3", account: "#9640" }), t), [
    { label: "Gateway model", value: "opus-5-5" },
    { label: "Cache lifetime", value: "5m" },
    { label: "Account", value: "#9640" },
    { label: "Account changed", value: "#20f3 → #9640" },
  ]);
  assert.deepEqual(gatewayFacts(gateway([], { accountChanged: null }), t).map(({ label }) => label), ["Gateway model", "Cache lifetime"]);
  assert.deepEqual(gatewayFacts(gateway([], { accountChanged: null, account: "dev-1@example.com", prevAccount: null }), t).slice(2), [{ label: "Account", value: "dev-1@example.com" }], "the account shows even when the gateway does not know the previous request");
  assert.deepEqual(gatewayFacts(undefined, t), []);
  assert.deepEqual(gatewayFacts(gateway([], { accountChanged: null, clientTool: "magpie", clientVersion: "0.11.2" }), t).slice(2), [{ label: "Client", value: "magpie 0.11.2" }]);
  assert.deepEqual(gatewayFacts(gateway([], { accountChanged: null, clientTool: "claude", clientVersion: null }), t).slice(2), [{ label: "Client", value: "claude" }]);
});

test("a break shows the cache-notice version that recorded it and the client the gateway saw", () => {
  assert.equal(versionsText({ pluginVersion: "0.2.5", gateway: gateway([], { clientTool: "magpie", clientVersion: "0.11.2" }) }, t), "cache-notice 0.2.5 · magpie 0.11.2");
  assert.equal(versionsText({ pluginVersion: "0.2.5" }, t), "cache-notice 0.2.5");
  assert.equal(versionsText({ gateway: gateway([], { clientTool: "magpie", clientVersion: "0.12.0" }) }, t), "magpie 0.12.0", "entries recorded before versions were kept show only the client");
  assert.equal(versionsText({ pluginVersion: null, gateway: gateway([]) }, t), "");
});

test("the totals count breaks from the history and show responses and a rate only when every device counted the whole window", () => {
  const since = Date.parse("2026-12-11T03:20:00Z");
  const total = { "2026-12-11T03": { responses: 30, breaks: 1 }, "2026-12-11T04": { responses: 10, breaks: 3 } };
  const device = (name, countedFrom) => ({ id: name, name, countedFrom });
  const covered = [device("a", "2026-12-01T00"), device("b", "2026-12-11T03")];
  assert.deepEqual(reportTotals({ devices: covered, total }, since, 2), { responses: 40, breaks: 4, rate: 0.1, uncovered: [] });
  assert.equal(reportTotals({ devices: covered, total }, since, 32).breaks, 32, "history the counters missed is not hidden");

  const fresh = reportTotals({ devices: [covered[0], device("b", "2026-12-11T04")], total }, since, 32);
  assert.deepEqual(fresh, { responses: null, breaks: 32, rate: null, uncovered: [{ name: "b", countedFrom: "2026-12-11T04" }] });
  const at = (time) => new Date(time).toISOString();
  assert.equal(uncoveredText(fresh.uncovered[0], t, at), "b has counted responses only since 2026-12-11T04:00:00.000Z.");
  const [none, older] = reportTotals({ devices: [device("c", null), { id: "d", name: "d" }], total: {} }, since, 0).uncovered;
  assert.equal(uncoveredText(none, t, at), "c has not counted any responses yet.");
  assert.equal(uncoveredText(older, t, at), "d runs an older version that does not say when it started counting.");
});

test("the cause table groups by the shown cause", () => {
  const rows = [entry({ kind: "unknown" }, gateway([{ kind: "account" }])), entry({ kind: "expired", gapMs: 1, lifetimeMs: 1 }), entry({ kind: "unknown" }, gateway([{ kind: "account" }]))].map((item) => ({ entry: item, ...describeBreak(item, t) }));
  assert.deepEqual(causeTable(rows), [
    { kind: "expired", count: 1, written: 192_635, fromGateway: 0 },
    { kind: "account", count: 2, written: 385_270, fromGateway: 2 },
  ]);
});

test("the device table counts breaks and written tokens per device, most breaks first", () => {
  const on = (device, deviceName, write) => ({ ...entry({ kind: "unknown" }), device, deviceName, write });
  const rows = [on("b", "mbp-b", 100), on("a", "mbp-a", 10), on("b", "mbp-b", null), on("c", "mbp-c", 5)].map((item) => ({ entry: item, ...describeBreak(item, t) }));
  assert.deepEqual(deviceTable(rows), [
    { device: "b", name: "mbp-b", count: 2, written: 100 },
    { device: "a", name: "mbp-a", count: 1, written: 10 },
    { device: "c", name: "mbp-c", count: 1, written: 5 },
  ]);
});

test("the hidden causes read from the address keep only known kinds, and toggling writes them back in one order", () => {
  assert.deepEqual(hiddenKinds("unknown,first,from-a-newer-peer,first"), ["first", "unknown"]);
  assert.deepEqual(hiddenKinds(null), []);
  assert.equal(toggleHidden(["unknown"], "first"), "first,unknown");
  assert.equal(toggleHidden(["first", "unknown"], "first"), "unknown");
  assert.equal(toggleHidden(["first"], "first"), null);
});

const local = (day, hour, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
const breakAt = (time, write, extra = {}) => ({ time, entry: { device: "a", deviceName: "mbp", write, ...extra } });

test("the hour grid sums tokens written per local hour and compares each day with the same whole hours the day before", () => {
  const since = local(10, 18);
  const until = local(12, 18);
  const rows = [breakAt(local(11, 9, 30), 100), breakAt(local(12, 9, 10), 40), breakAt(local(12, 9, 50), 20)];
  const grid = hourGrid(rows, since, until, since);
  assert.deepEqual(grid.days.map((day) => day.start), [local(10, 0), local(11, 0), local(12, 0)]);
  assert.equal(grid.days[0].cells.slice(0, 18).every((cell) => cell === null), true, "hours before the window are empty");
  assert.equal(grid.days[2].cells.slice(18).every((cell) => cell === null), true, "hours after now are empty");
  assert.deepEqual([grid.days[1].cells[9].count, grid.days[1].cells[9].written, grid.days[2].cells[9].count, grid.days[2].cells[9].written], [1, 100, 2, 60]);
  assert.equal(grid.max, 100);
  assert.deepEqual(grid.days.map((day) => day.change), [null, null, -0.4], "a day after a partial day has no change, and today compares with yesterday until the same hour");
  const late = hourGrid(rows, since, until, local(11, 12));
  assert.equal(late.days[1].cells[9].recorded, false);
  assert.equal(late.days[2].change, null, "no change when the day before was not recorded on every device");
  assert.deepEqual(hourGrid(rows, since, until, null).days.map((day) => day.change), [null, null, null], "no change when a device cannot say since when it records");
});

test("a version boundary is the first time a device shows a newer version, and old sessions do not move it back", () => {
  const plugin = (time, device, version) => ({ time, entry: { device, deviceName: device, pluginVersion: version } });
  const client = (time, version) => ({ time, entry: { device: "a", deviceName: "a", gateway: { clientTool: "magpie", clientVersion: version } } });
  const rows = [plugin(1, "a", "0.4.0"), plugin(2, "a", "0.4.1"), plugin(3, "a", "0.4.0"), plugin(4, "a", "0.4.1"), plugin(5, "b", "0.4.1"), plugin(6, "b", "0.4.10"), plugin(7, "a", "0.4.10"), client(8, "0.11.2"), client(9, "0.12.0")];
  assert.deepEqual(versionMarkers(rows, t).map(({ label, at, devices }) => [label, at, devices]), [
    ["cache-notice 0.4.1", 2, ["a"]],
    ["cache-notice 0.4.10", 6, ["b", "a"]],
    ["magpie 0.12.0", 9, ["a"]],
  ]);
});

test("version badges merge until no two labels overlap, and each sits between the lines it names", () => {
  const charPx = 6.6;
  const gapPx = 4;
  const extent = ({ x, label }) => [x - (label.length * charPx) / 2, x + (label.length * charPx) / 2];
  const cases = [
    [{ x: 100, number: 1 }, { x: 112, number: 2 }, { x: 120, number: 3 }, { x: 120, number: 4 }, { x: 200, number: 5 }, { x: 260, number: 6 }],
    [{ x: 50, number: 10 }, { x: 70, number: 11 }, { x: 88, number: 12 }],
    [{ x: 0, number: 1 }, { x: 18, number: 2 }, { x: 36, number: 3 }, { x: 54, number: 4 }],
  ];
  for (const lines of cases) {
    const badges = versionBadges(lines, charPx, gapPx);
    assert.deepEqual(badges.flatMap((badge) => badge.label.split("·").map(Number)), lines.map((line) => line.number));
    for (let index = 1; index < badges.length; index += 1) assert.ok(extent(badges[index])[0] - extent(badges[index - 1])[1] >= gapPx, JSON.stringify(badges));
  }
  assert.deepEqual(versionBadges(cases[0], charPx, gapPx), [
    { x: 110, label: "1·2·3·4" },
    { x: 200, label: "5" },
    { x: 260, label: "6" },
  ]);
});

test("steps give tokens written per recorded hour between boundaries, with the change from the step before", () => {
  const rows = [breakAt(local(11, 1), 600), breakAt(local(11, 5), 300), breakAt(local(11, 7), 100)];
  const steps = periodSteps(rows, local(11, 0), local(11, 8), [local(11, 4), local(12, 0)], local(11, 0));
  assert.deepEqual(steps.map(({ from, to, count, written, perHour }) => [from, to, count, written, perHour]), [
    [local(11, 0), local(11, 4), 1, 600, 150],
    [local(11, 4), local(11, 8), 2, 400, 100],
  ]);
  assert.deepEqual(steps.map((step) => step.change), [null, -1 / 3]);
  const late = periodSteps(rows, local(11, 0), local(11, 8), [local(11, 4)], local(11, 2));
  assert.deepEqual([late[0].counted, late[0].count, late[0].perHour], [local(11, 2), 0, 0], "a step counts only the hours since every device records");
  assert.deepEqual(periodSteps(rows, local(11, 0), local(11, 8), [local(11, 4)], local(11, 6)).map((step) => step.perHour), [null, 50]);
  assert.equal(periodSteps(rows, local(11, 0), local(11, 8), [local(11, 4)], null)[1].change, null);
});

test("devices record since the latest of their oldest breaks, and an older peer that does not say makes it unknown", () => {
  assert.equal(recordedSince([{ recordedFrom: "2026-12-10T19:11:00.000Z" }, { recordedFrom: "2026-12-11T02:00:00.000Z" }, { recordedFrom: null }]), Date.parse("2026-12-11T02:00:00.000Z"));
  assert.equal(recordedSince([{ recordedFrom: "2026-12-10T19:11:00.000Z" }, {}]), null);
  assert.equal(recordedSince([{ recordedFrom: null }]), null);
});
