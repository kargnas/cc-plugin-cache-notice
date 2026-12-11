import type { Settings } from "../api";

export const CATEGORIES = ["notices", "appearance", "rule", "dashboard", "gateway"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Control =
  | { kind: "switch" }
  | { kind: "select"; options: string[] }
  | { kind: "language" }
  | { kind: "segmented"; options: string[] }
  | { kind: "number"; min: number; max: number; suffix?: string }
  | { kind: "lines"; maxLines: number; maxLength: number }
  | { kind: "causes" }
  | { kind: "theme" }
  | { kind: "url" };

export type Def = { id: string; path: string[]; category: Category; control: Control; blockedBy?: (settings: Settings) => "enabled" | "responseLines" | null };

const MAX_TOKENS = 100_000_000;

const needsNotices = (settings: Settings) => (settings.enabled ? null : "enabled");
const needsResponseLines = (settings: Settings) => (!settings.enabled ? "enabled" : settings.responseLines === "off" ? "responseLines" : null);

export const DEFS: Def[] = [
  { id: "enabled", path: ["enabled"], category: "notices", control: { kind: "switch" } },
  { id: "responseLines", path: ["responseLines"], category: "notices", control: { kind: "select", options: ["off", "breaks", "all"] }, blockedBy: needsNotices },
  { id: "notifyOnToolResponses", path: ["notifyOnToolResponses"], category: "notices", control: { kind: "switch" }, blockedBy: needsResponseLines },
  { id: "notifyOnFinalResponse", path: ["notifyOnFinalResponse"], category: "notices", control: { kind: "switch" }, blockedBy: needsResponseLines },
  { id: "turnSummary", path: ["turnSummary"], category: "notices", control: { kind: "select", options: ["off", "end", "every"] }, blockedBy: needsNotices },
  { id: "theme", path: [], category: "appearance", control: { kind: "theme" } },
  { id: "language", path: ["language"], category: "appearance", control: { kind: "language" } },
  { id: "format", path: ["format"], category: "appearance", control: { kind: "segmented", options: ["detailed", "compact"] } },
  { id: "breakBelowPercent", path: ["breakBelowPercent"], category: "rule", control: { kind: "number", min: 1, max: 100, suffix: "%" } },
  { id: "minReusableTokens", path: ["minReusableTokens"], category: "rule", control: { kind: "number", min: 0, max: MAX_TOKENS } },
  { id: "minRewrittenTokens", path: ["minRewrittenTokens"], category: "rule", control: { kind: "number", min: 0, max: MAX_TOKENS } },
  { id: "ignoreModels", path: ["ignoreModels"], category: "rule", control: { kind: "lines", maxLines: 50, maxLength: 200 } },
  { id: "excludeCauses", path: ["excludeCauses"], category: "rule", control: { kind: "causes" } },
  { id: "history", path: ["history"], category: "dashboard", control: { kind: "switch" } },
  { id: "autoStart", path: ["server", "autoStart"], category: "dashboard", control: { kind: "switch" } },
  { id: "zgapUrl", path: ["zgap", "url"], category: "gateway", control: { kind: "url" } },
];
