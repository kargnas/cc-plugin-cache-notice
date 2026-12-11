import { cacheLifetimeMs, cachedPromptTokens } from "./rule.mjs";

export const CAUSES = Object.freeze([
  {
    kind: "expired",
    fact: ({ latest, previous }) => {
      if (!previous) return null;
      const gapMs = latest.at - previous.at;
      const lifetimeMs = cacheLifetimeMs(previous.usage);
      return gapMs > lifetimeMs ? { gapMs, lifetimeMs } : null;
    },
    params: (cause, { duration }) => ({ gap: duration(cause.gapMs), lifetime: duration(cause.lifetimeMs) }),
  },
  {
    kind: "compaction",
    fact: ({ compacted }) => (compacted ? {} : null),
    params: () => ({}),
  },
  {
    kind: "model",
    fact: ({ latest, previous }) => (previous && previous.model !== latest.model ? { from: previous.model, to: latest.model } : null),
    params: (cause, { model }) => ({ from: model(cause.from), to: model(cause.to) }),
  },
  {
    kind: "effort",
    fact: ({ latest, previous }) => (previous?.effort && latest.effort && previous.effort !== latest.effort ? { from: previous.effort, to: latest.effort } : null),
    params: (cause) => ({ from: cause.from, to: cause.to }),
  },
  {
    kind: "first",
    fact: ({ previous }) => (!previous || cachedPromptTokens(previous.usage) === 0 ? {} : null),
    params: () => ({}),
  },
]);

export const UNKNOWN_CAUSE = Object.freeze({ kind: "unknown", params: () => ({}) });

export function findCause(pair) {
  for (const { kind, fact } of CAUSES) {
    const found = fact(pair);
    if (found) return { kind, ...found };
  }
  return { kind: UNKNOWN_CAUSE.kind };
}

export const causeEntry = (kind) => CAUSES.find((cause) => cause.kind === kind) ?? UNKNOWN_CAUSE;
