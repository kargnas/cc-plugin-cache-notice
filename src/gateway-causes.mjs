const EXPLAINED_BY_GATEWAY = new Set(["unknown", "first", "unchanged"]);
// The gateway can see a request's start up to the length of the response before the transcript's timestamp.
export const REQUEST_LEAD_MS = 60 * 60_000;

const prefixFields = ({ prefixChanges }) => (typeof prefixChanges === "string" ? prefixChanges.split(",").filter(Boolean) : []);

// Claude Code puts a per-request billing header in system block 0, so only later blocks show an edited system prompt.
const systemPromptField = (field) => field === "system" || Number(/^system\.(\d+)$/.exec(field)?.[1] ?? 0) >= 1;

const named = (key, value) => (typeof value === "string" && value !== "" ? { [key]: value } : {});

export const GATEWAY_CAUSES = Object.freeze([
  {
    kind: "tools",
    fact: (event) => (prefixFields(event).includes("tools") ? {} : null),
  },
  {
    kind: "system",
    fact: (event) => (prefixFields(event).some(systemPromptField) ? {} : null),
  },
  {
    kind: "edited",
    fact: ({ sharedMessageCount: shared, prevMessageCount: previous }) => (Number.isInteger(shared) && Number.isInteger(previous) && shared < previous - 1 ? {} : null),
  },
  {
    kind: "effort",
    fact: ({ prevTopEffort: from, topEffort: to }) => (typeof from === "string" && typeof to === "string" && from !== to ? { ...named("from", from), ...named("to", to) } : null),
  },
]);

export function gatewayCauses(event) {
  if (event.accountChanged === true) return [{ kind: "account", ...named("from", event.prevAccount), ...named("to", event.account) }];
  return GATEWAY_CAUSES.flatMap(({ kind, fact }) => {
    const found = fact(event);
    return found ? [{ kind, ...found }] : [];
  });
}

export function gatewayDetail(event, localCause) {
  return {
    accountChanged: typeof event.accountChanged === "boolean" ? event.accountChanged : null,
    ...("account" in event ? { account: event.account ?? null } : {}),
    ...("prevAccount" in event ? { prevAccount: event.prevAccount ?? null } : {}),
    causes: EXPLAINED_BY_GATEWAY.has(localCause?.kind) ? gatewayCauses(event) : [],
    responseModel: event.responseModel ?? null,
    cacheTtl: event.cacheTtl ?? null,
    clientTool: event.clientTool ?? null,
    clientVersion: event.clientVersion ?? null,
  };
}

export async function enrichHistory(entries, since, lookup) {
  const ids = entries.map((entry) => entry.responseId).filter((id) => typeof id === "string" && id !== "");
  const start = since ?? Math.min(...entries.map((entry) => Date.parse(entry.at)));
  const { events, ...gateway } = await lookup(ids, ids.length ? new Date(start - REQUEST_LEAD_MS).toISOString() : null);
  return {
    entries: entries.map((entry) => (events.has(entry.responseId) ? { ...entry, gateway: gatewayDetail(events.get(entry.responseId), entry.cause) } : entry)),
    gateway,
  };
}
