import { cacheLifetimeMs, cachedPromptTokens } from "./rule.mjs";

const SHOWN_TOOL_NAMES = 3;

function toolNames({ added, removed }) {
  const names = [...added.map((name) => `+${name}`), ...removed.map((name) => `−${name}`)];
  const hidden = names.length - SHOWN_TOOL_NAMES;
  return [...names.slice(0, SHOWN_TOOL_NAMES), ...(hidden > 0 ? [`+${hidden}`] : [])].join(" ");
}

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
    kind: "system",
    fact: ({ request }) => (request?.()?.system ? {} : null),
    params: () => ({}),
  },
  {
    kind: "tools",
    fact: ({ request }) => request?.()?.tools ?? null,
    params: (cause) => ({ names: toolNames(cause) }),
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
    fact: ({ previous }) => (!previous || cachedPromptTokens(previous.lastRequest) === 0 ? {} : null),
    params: () => ({}),
  },
  {
    kind: "unchanged",
    fact: ({ request }) => {
      const change = request?.();
      return change?.sameShape && change.sameSettings && change.keptMessages === true ? {} : null;
    },
    params: () => ({}),
  },
]);

export const UNKNOWN_CAUSE = Object.freeze({ kind: "unknown", params: () => ({}) });

export const CAUSE_KINDS = Object.freeze([...CAUSES.map(({ kind }) => kind), UNKNOWN_CAUSE.kind]);

export function findCause(pair) {
  for (const { kind, fact } of CAUSES) {
    const found = fact(pair);
    if (found) return { kind, ...found };
  }
  return { kind: UNKNOWN_CAUSE.kind };
}

export const causeEntry = (kind) => CAUSES.find((cause) => cause.kind === kind) ?? UNKNOWN_CAUSE;
