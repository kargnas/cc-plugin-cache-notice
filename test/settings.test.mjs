import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { LANGUAGES } from "../src/i18n.mjs";
import { CHAT_CHIPS } from "../src/lines.mjs";
import { DEFAULT_SETTINGS, SettingsError, applyPatch, normalizeSettings, readSettings, writeNtfyToken, writeSettings } from "../src/settings.mjs";
import { DEFAULTS, tempDir } from "./helpers.mjs";

test("settings accept only known keys and values in range, and the language is one of the seven", () => {
  assert.deepEqual(normalizeSettings({}), JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
  assert.equal(normalizeSettings({}).language, "en");
  for (const language of LANGUAGES) assert.equal(normalizeSettings({ language }).language, language);
  assert.deepEqual(normalizeSettings({ ignoreModels: [" a ", "a", ""] }).ignoreModels, ["a"]);
  assert.deepEqual(normalizeSettings({ excludeCauses: ["unknown", "compaction", "compaction"] }).excludeCauses, ["compaction", "unknown"]);
  for (const excludeCauses of ["compaction", ["account"], [null]]) assert.throws(() => normalizeSettings({ excludeCauses }), { code: "error.causes" }, JSON.stringify(excludeCauses));
  assert.equal(normalizeSettings({ ntfyServer: " https://ntfy.example.com/ " }).ntfyServer, "https://ntfy.example.com");
  const invalid = [{ breakBelowPercent: 0 }, { breakBelowPercent: 50.5 }, { format: "loud" }, { enabled: "yes" }, { unknown: 1 }, []];
  invalid.push({ ntfyServer: "ftp://ntfy.example.com" }, { ntfyServer: "https://ntfy.example.com/?x=1" }, { ntfyServer: "not a url" }, { ntfyTopic: "a/b" });
  invalid.push({ language: "zh" }, { language: "KO" }, { language: "" }, { language: 1 });
  invalid.push({ turnSummary: true }, { turnSummary: false }, { turnSummary: "always" });
  for (const turnSummary of ["off", "end", "every"]) assert.equal(normalizeSettings({ turnSummary }).turnSummary, turnSummary);
  for (const bad of invalid) assert.throws(() => normalizeSettings(bad), SettingsError, JSON.stringify(bad));
  assert.throws(() => normalizeSettings({ language: "xx" }), { message: "language: must be one of en, ko, zh-CN, ja, es, de, fr" });
});

test("push stays off until a topic is set, and the default server is the public ntfy.sh", () => {
  assert.equal(DEFAULTS.ntfyServer, "https://ntfy.sh");
  assert.equal(DEFAULTS.ntfyTopic, "");
  assert.equal(DEFAULTS.pushNotification, "off");
  assert.throws(() => normalizeSettings({ pushNotification: "all" }), { code: "error.ntfyTopicRequired" });
  assert.equal(normalizeSettings({ pushNotification: "final", ntfyTopic: "my-topic" }).pushNotification, "final");
});

test("pushFormat and server default to the documented values, and sub-keys are validated", () => {
  assert.deepEqual(DEFAULTS.pushFormat, { mode: "chips", chips: [...CHAT_CHIPS.detailed], title: "", body: "{line}", tags: ["warning"], priority: 3 });
  assert.deepEqual(DEFAULTS.server, { autoStart: true, tailnet: false, lan: false });
  assert.deepEqual(normalizeSettings({ pushFormat: { mode: "template" } }).pushFormat, { ...DEFAULTS.pushFormat, mode: "template" });
  const rejects = [
    [{ pushFormat: { mode: "html" } }, "error.oneOf"],
    [{ pushFormat: { chips: [] } }, "error.chips"],
    [{ pushFormat: { chips: ["status", "status"] } }, "error.chips"],
    [{ pushFormat: { chips: ["status", "colour"] } }, "error.unknownChip"],
    [{ pushFormat: { body: "  " } }, "error.required"],
    [{ pushFormat: { title: "x".repeat(251) } }, "error.textLength"],
    [{ pushFormat: { tags: ["two words"] } }, "error.tags"],
    [{ pushFormat: { tags: ["a,b"] } }, "error.tags"],
    [{ pushFormat: { priority: 6 } }, "error.integerRange"],
    [{ pushFormat: "chips" }, "error.group"],
    [{ server: { autoStart: "yes" } }, "error.boolean"],
  ];
  for (const [input, code] of rejects) assert.throws(() => normalizeSettings(input), { code }, JSON.stringify(input));
});

test("an unknown template placeholder is rejected at save time with its name", () => {
  assert.throws(() => normalizeSettings({ pushFormat: { body: "{line} on {hostname}" } }), { code: "error.unknownPlaceholder", params: { key: "pushFormat.body", name: "{hostname}" } });
  assert.throws(() => normalizeSettings({ pushFormat: { title: "{Project}" } }), { message: "pushFormat.title: unknown placeholder {Project}" });
  assert.equal(normalizeSettings({ pushFormat: { title: "{status} {statusText} {project} { } {1}" } }).pushFormat.title, "{status} {statusText} {project} { } {1}");
});

test("a patch changes only its keys, and unknown keys are listed by name", () => {
  const current = normalizeSettings({ format: "compact", language: "ko" });
  assert.deepEqual(applyPatch(current, { breakBelowPercent: 70 }), { ...current, breakBelowPercent: 70 });
  assert.throws(() => applyPatch(current, { breakBelowPercent: 70, colour: "red", size: 3 }), { code: "error.unknownKeys", unknownKeys: ["colour", "size"] });
  assert.throws(() => applyPatch(current, { server: { autoStart: false, port: 1 } }), { unknownKeys: ["server.port"] });
  assert.throws(() => applyPatch(current, null), { code: "error.notObject" });
});

test("a patch to a group changes only the sub-keys it names", () => {
  const current = normalizeSettings({ server: { tailnet: true, lan: true }, pushFormat: { mode: "template", body: "{project}" } });
  assert.deepEqual(applyPatch(current, { server: { autoStart: false } }).server, { autoStart: false, tailnet: true, lan: true });
  assert.deepEqual(applyPatch(current, { pushFormat: { priority: 5 } }).pushFormat, { ...current.pushFormat, priority: 5 });
  assert.throws(() => applyPatch(current, { pushFormat: { body: "" } }), { code: "error.required" });
  assert.throws(() => applyPatch(current, { server: true }), { code: "error.group" });
});

test("settings and the ntfy token are written as 0600 files", () => {
  const dir = tempDir();
  const file = path.join(dir, "settings.json");
  assert.deepEqual(readSettings(file), DEFAULTS, "a missing file means defaults");
  writeSettings({ ...DEFAULTS, format: "compact" }, file);
  assert.equal(readSettings(file).format, "compact");
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  const token = path.join(dir, "ntfy.token");
  writeNtfyToken(" tk_secret ", token);
  assert.equal(fs.readFileSync(token, "utf8"), "tk_secret\n");
  assert.equal(fs.statSync(token).mode & 0o777, 0o600);
  assert.throws(() => writeNtfyToken("has space", token), { code: "error.ntfyToken" });
  writeNtfyToken(null, token);
  assert.equal(fs.existsSync(token), false);
});
