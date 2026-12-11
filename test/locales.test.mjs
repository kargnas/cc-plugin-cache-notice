import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { LANGUAGES, LOCALES, translator } from "../src/i18n.mjs";
import { CHAT_CHIPS, responseLine, summaryLine } from "../src/lines.mjs";
import { LINE_PREFIXES } from "../src/marks.mjs";
import { PLACEHOLDERS, placeholderNames } from "../src/template.mjs";
import { ROOT } from "./helpers.mjs";

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;
const flatKeys = (object, prefix = "") => Object.entries(object).flatMap(([key, value]) => (typeof value === "object" ? flatKeys(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value]]));
const interpolations = (text) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();

test("every language file has the keys and interpolations of en, and the plural forms that language uses", () => {
  const english = new Map(flatKeys(LOCALES.en).map(([key, value]) => [key.replace(PLURAL_SUFFIX, ""), value]));
  const plurals = new Set(flatKeys(LOCALES.en).map(([key]) => key).filter((key) => PLURAL_SUFFIX.test(key)).map((key) => key.replace(PLURAL_SUFFIX, "")));
  for (const language of LANGUAGES) {
    const entries = flatKeys(LOCALES[language]);
    const keys = entries.map(([key]) => key);
    assert.deepEqual([...new Set(keys.map((key) => key.replace(PLURAL_SUFFIX, "")))].sort(), [...english.keys()].sort(), language);
    for (const [key, value] of entries) {
      assert.ok(typeof value === "string" && value.trim(), `${language} ${key} is empty`);
      assert.deepEqual(interpolations(value), interpolations(english.get(key.replace(PLURAL_SUFFIX, ""))), `${language} ${key} interpolations`);
    }
    const categories = new Intl.PluralRules(language).resolvedOptions().pluralCategories;
    for (const plural of plurals) {
      assert.ok(keys.includes(`${plural}_other`), `${language} ${plural}_other`);
      assert.equal(keys.includes(`${plural}_one`), categories.includes("one"), `${language} ${plural}_one`);
    }
  }
});

test("each language's default push title uses only whitelisted placeholders", () => {
  for (const language of LANGUAGES) {
    const names = placeholderNames(translator(language)("push.defaultTitle"));
    assert.deepEqual(names, ["project"], language);
    assert.ok(names.every((name) => PLACEHOLDERS.includes(name)));
  }
});

test("every translation key the dashboard names literally exists in English", () => {
  const source = path.join(ROOT, "web", "src");
  const files = fs.readdirSync(source, { recursive: true }).filter((file) => /\.(tsx?|mjs)$/.test(file));
  const english = new Set(flatKeys(LOCALES.en).map(([key]) => key.replace(PLURAL_SUFFIX, "")));
  const used = new Set(files.flatMap((file) => [...fs.readFileSync(path.join(source, file), "utf8").matchAll(/\bt\(\s*"([A-Za-z0-9_.]+)"/g)].map((match) => match[1])));
  assert.ok(used.size > 150, `found only ${used.size} keys`);
  for (const key of used) assert.ok(english.has(key), key);
});

test("every kind of chat line starts with an emoji from the T3 wrapper's prefix list", () => {
  const causes = [null, { kind: "expired", gapMs: 600_000, lifetimeMs: 300_000 }, { kind: "compaction" }, { kind: "model", from: "a", to: "b" }, { kind: "effort", from: "high", to: "low" }, { kind: "first" }, { kind: "unknown" }];
  const lines = [];
  for (const language of LANGUAGES) {
    for (const format of Object.keys(CHAT_CHIPS)) {
      const settings = { format, language };
      for (const status of ["kept", "low", "broke"]) {
        for (const cause of causes) lines.push(responseLine({ model: "m", read: 1, write: 1, ttl: 300_000, hit: 50, since: null, status, cause }, settings));
      }
      for (const running of [false, true]) {
        for (const status of ["kept", "low"]) lines.push(summaryLine({ responses: 2, read: 1, write: 1, hit: 50, status, broke: 1, duration: 1_000 }, settings, { running }));
      }
    }
  }
  for (const line of lines) assert.ok(LINE_PREFIXES.some((prefix) => line.startsWith(prefix)), line);
});
