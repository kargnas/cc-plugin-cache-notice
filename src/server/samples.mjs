import { responseLine, summaryLine } from "../lines.mjs";

export const SAMPLE_KEPT = Object.freeze({ model: "claude-opus-5-5", read: 751_960, write: 560, ttl: 3_600_000, hit: 99.9, since: 8_000, advisor: true, status: "kept", cause: null });
export const SAMPLE_LOW = Object.freeze({ model: "claude-opus-5-5", read: 22_634, write: 78_515, ttl: 300_000, hit: 22.3, since: 750_000, advisor: false, status: "low", cause: { kind: "expired", gapMs: 750_000, lifetimeMs: 300_000 } });
export const SAMPLE_BROKE = Object.freeze({ model: "claude-opus-5-5", read: 4_000, write: 200_000, ttl: 3_600_000, hit: 1.9, since: 95_000, advisor: false, status: "broke", cause: { kind: "effort", from: "xhigh", to: "high" } });
export const SAMPLE_RUNNING = Object.freeze({ responses: 3, read: 2_200_000, write: 210_000, hit: 91.2, status: "kept", broke: 1, duration: 95_000 });
export const SAMPLE_TURN = Object.freeze({ responses: 7, read: 6_300_000, write: 245_000, hit: 96.3, status: "kept", broke: 1, duration: 252_000 });

export function previewLines(format, language) {
  const settings = { format, language };
  return {
    kept: responseLine(SAMPLE_KEPT, settings),
    low: responseLine(SAMPLE_LOW, settings),
    broke: responseLine(SAMPLE_BROKE, settings),
    running: summaryLine(SAMPLE_RUNNING, settings, { running: true }),
    turn: summaryLine(SAMPLE_TURN, settings),
  };
}
