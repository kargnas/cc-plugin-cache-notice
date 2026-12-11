import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { api, errorText, RequestError, type ApplyResult, type Fleet, type PeerSettings, type Settings, type SettingsMeta } from "./api";
import { applyLanguage } from "./i18n";
import { patchOf, readPath, same, writePath } from "./settings-path";

type FleetState = { fleet: Fleet | null; loading: boolean; error: string | null; reload: (discover?: boolean) => Promise<Fleet | null> };

type Loaded = { settings: Settings; ntfyTokenSet: boolean; keys: string[] | null };
type Load = { status: "loading" } | { status: "error"; error: string; retrying: boolean } | { status: "ready" };

type Slot = { id: string; name: string; self: boolean } & (Exclude<Load, { status: "ready" }> | ({ status: "ready" } & Loaded));
type ReadySlot = Extract<Slot, { status: "ready" }>;
export type FailedSlot = Extract<Slot, { status: "error" }>;

type Target = { id: string; name: string; value: unknown };
type Failure = Target & { result: "rejected" | "unreachable"; reason: string };
export type Outcome = { status: "saving" } | { status: "saved" } | { status: "failed"; failures: Failure[] };
type FieldView = { values: Target[]; mixed: boolean; value: unknown; modified: boolean; unsupported: string[] };
type Gate = { status: "loading" } | { status: "error"; error: string } | { status: "failed" } | { status: "ready" };

type Workspace = {
  gate: Gate;
  slots: Slot[];
  primary: ReadySlot | null;
  field: (path: readonly string[]) => FieldView;
  outcome: (path: readonly string[]) => Outcome | null;
  write: (path: readonly string[], value: unknown) => void;
  writeEach: (path: readonly string[], values: Target[]) => void;
  retry: (path: readonly string[]) => void;
  reload: (id: string) => void;
};

type SelfUpdate = Partial<Pick<SettingsMeta, "settings" | "ntfyTokenSet">>;

type AppState = { meta: SettingsMeta; updateSelf: (update: SelfUpdate) => void; fleet: FleetState; workspace: Workspace };

type Pending = Record<string, Record<string, unknown>>;
type Run = { count: number; failures: Map<string, Failure> };

const SAVED_MS = 2_000;

const AppContext = createContext<AppState | null>(null);

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp needs AppProvider");
  return value;
}

export const isReady = (slot: Slot): slot is ReadySlot => slot.status === "ready";

export const supports = (slot: ReadySlot, key: string) => slot.keys === null || slot.keys.includes(key);

const keyOf = (path: readonly string[]) => path.join(".");

const without = <T,>(record: Record<string, T>, key: string): Record<string, T> => Object.fromEntries(Object.entries(record).filter(([name]) => name !== key));

function dropPending(pending: Pending, key: string, id: string): Pending {
  const values = pending[key];
  if (!values || !(id in values)) return pending;
  const rest = without(values, id);
  return Object.keys(rest).length ? { ...pending, [key]: rest } : without(pending, key);
}

const overlay = (settings: Settings, pending: Pending, id: string) =>
  Object.entries(pending).reduce((next, [key, values]) => (id in values ? writePath(next, key.split("."), values[id]) : next), settings);

function scopeKeyOf(device: string | null, fleet: Fleet | null): string | null {
  if (device === null) return "self";
  if (device !== "all") return device;
  if (!fleet) return null;
  return ["self", ...fleet.devices.filter((entry) => entry.paired).map((entry) => entry.id).sort()].join(",");
}

function useFleetState(): FleetState {
  const [fleet, setFleet] = useState<Fleet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async (discover = false) => {
    setLoading(true);
    setError(null);
    try {
      const next = discover ? await api.post<Fleet>("api/fleet/discover") : await api.get<Fleet>("api/fleet");
      setFleet(next);
      return next;
    } catch (failure) {
      setError(errorText(failure));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { fleet, loading, error, reload };
}

function useWorkspaceState(device: string | null, fleet: FleetState, meta: SettingsMeta, setMeta: (update: (meta: SettingsMeta) => SettingsMeta) => void): Workspace {
  const { t } = useTranslation();
  const [loads, setLoads] = useState<Record<string, Load>>({ self: { status: "ready" } });
  const [peers, setPeers] = useState<Record<string, Loaded>>({});
  const [pending, setPending] = useState<Pending>({});
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const requests = useRef(new Map<string, number>());
  const selfFresh = useRef(true);
  const queues = useRef(new Map<string, Promise<void>>());
  const runs = useRef(new Map<string, Run>());
  const timers = useRef(new Map<string, number>());
  const stamps = useRef({ next: 0, latest: new Map<string, number>() });
  const scopeKey = scopeKeyOf(device, fleet.fleet);

  const load = useCallback(
    (id: string, retry: boolean) => {
      const request = (requests.current.get(id) ?? 0) + 1;
      requests.current.set(id, request);
      setLoads((all) => {
        const previous = all[id];
        return { ...all, [id]: retry && previous?.status === "error" ? { ...previous, retrying: true } : { status: "loading" } };
      });
      const settle = (next: Load, loaded?: Loaded) => {
        if (requests.current.get(id) !== request) return;
        if (loaded) setPeers((all) => ({ ...all, [id]: loaded }));
        setLoads((all) => ({ ...all, [id]: next }));
      };
      const fail = (failure: unknown) => settle({ status: "error", error: errorText(failure), retrying: false });
      if (id === "self") {
        api.get<SettingsMeta>("api/settings").then((fresh) => {
          setMeta(() => fresh);
          settle({ status: "ready" });
        }, fail);
      } else {
        api.get<PeerSettings>(`api/fleet/peers/${encodeURIComponent(id)}/settings`).then((peer) => settle({ status: "ready" }, { settings: peer.settings, ntfyTokenSet: peer.ntfyTokenSet, keys: peer.keys }), fail);
      }
    },
    [setMeta],
  );

  useEffect(() => {
    if (scopeKey === null) return;
    const fresh = selfFresh.current;
    selfFresh.current = false;
    setOutcomes({});
    for (const id of scopeKey.split(",")) if (!(fresh && id === "self")) load(id, false);
  }, [scopeKey, load]);

  const selfName = fleet.fleet?.devices.find((entry) => entry.self)?.name ?? t("dash.device.thisDevice");
  const nameOf = (id: string) => (id === "self" ? selfName : (fleet.fleet?.devices.find((entry) => entry.id === id)?.name ?? t("dash.device.unknown")));

  const ids = (scopeKey?.split(",") ?? []).sort((a, b) => Number(b === "self") - Number(a === "self") || nameOf(a).localeCompare(nameOf(b)));
  const slots = ids.map((id): Slot => {
    const base = { id, name: nameOf(id), self: id === "self" };
    const state = loads[id] ?? { status: "loading" };
    if (state.status !== "ready") return { ...base, ...state };
    const loaded = id === "self" ? { settings: meta.settings, ntfyTokenSet: meta.ntfyTokenSet, keys: null } : peers[id];
    return { ...base, status: "ready", ...loaded, settings: overlay(loaded.settings, pending, id) };
  });
  const ready = slots.filter(isReady);

  let gate: Gate = { status: "ready" };
  if (scopeKey === null) gate = fleet.error ? { status: "error", error: fleet.error } : { status: "loading" };
  else if (slots.some((slot) => slot.status === "loading")) gate = { status: "loading" };
  else if (slots.every((slot) => slot.status === "error")) gate = { status: "failed" };

  const mergeSlot = (id: string, path: readonly string[], value: unknown) => {
    if (id === "self") setMeta((current) => ({ ...current, settings: writePath(current.settings, path, value) }));
    else setPeers((all) => (all[id] ? { ...all, [id]: { ...all[id], settings: writePath(all[id].settings, path, value) } } : all));
  };

  const send = async (path: readonly string[], targets: Target[], failures: Map<string, Failure>, stamp: number) => {
    const key = keyOf(path);
    const groups = new Map<string, Target[]>();
    for (const target of targets) {
      const group = JSON.stringify(target.value);
      groups.set(group, [...(groups.get(group) ?? []), target]);
    }
    await Promise.all(
      [...groups.values()].map(async (group) => {
        const value = group[0].value;
        let results: ApplyResult[];
        try {
          ({ results } = await api.post<{ results: ApplyResult[] }>("api/fleet/apply", { targets: group.map((target) => target.id), patch: patchOf(path, value) }));
        } catch (failure) {
          const result = failure instanceof RequestError ? "rejected" : "unreachable";
          results = group.map((target) => ({ id: target.id, name: target.name, result, reason: errorText(failure) }));
        }
        group.forEach((target, index) => {
          const answer = results[index];
          if (stamps.current.latest.get(`${key}|${target.id}`) === stamp) setPending((all) => dropPending(all, key, target.id));
          if (answer.result === "ok") {
            const saved = answer.settings ? readPath(answer.settings, path) : value;
            failures.delete(target.id);
            mergeSlot(target.id, path, saved);
            if (target.id === "self" && path[0] === "language") void applyLanguage(String(saved));
          } else {
            failures.set(target.id, { ...target, result: answer.result, reason: answer.reason ?? "" });
          }
        });
      }),
    );
  };

  const enqueue = (path: readonly string[], targets: Target[]) => {
    if (!targets.length) return;
    const key = keyOf(path);
    const stamp = (stamps.current.next += 1);
    for (const target of targets) stamps.current.latest.set(`${key}|${target.id}`, stamp);
    setPending((all) => ({ ...all, [key]: { ...all[key], ...Object.fromEntries(targets.map((target) => [target.id, target.value])) } }));
    window.clearTimeout(timers.current.get(key));
    setOutcomes((all) => ({ ...all, [key]: { status: "saving" } }));
    const run = runs.current.get(key) ?? { count: 0, failures: new Map<string, Failure>() };
    run.count += 1;
    runs.current.set(key, run);
    const job = (queues.current.get(key) ?? Promise.resolve()).then(() => send(path, targets, run.failures, stamp));
    queues.current.set(key, job);
    void job.then(() => {
      if (queues.current.get(key) === job) queues.current.delete(key);
      run.count -= 1;
      if (run.count > 0) return;
      runs.current.delete(key);
      const failures = [...run.failures.values()];
      setOutcomes((all) => ({ ...all, [key]: failures.length ? { status: "failed", failures } : { status: "saved" } }));
      if (!failures.length) timers.current.set(key, window.setTimeout(() => setOutcomes((all) => without(all, key)), SAVED_MS));
    });
  };

  const field = (path: readonly string[]): FieldView => {
    const fallback = readPath(meta.defaults, path);
    const values = ready.filter((slot) => supports(slot, path[0])).map((slot) => ({ id: slot.id, name: slot.name, value: readPath(slot.settings, path) }));
    const mixed = values.some((entry) => !same(entry.value, values[0].value));
    return {
      values,
      mixed,
      value: mixed ? null : values.length ? values[0].value : fallback,
      modified: values.some((entry) => !same(entry.value, fallback)),
      unsupported: ready.filter((slot) => !supports(slot, path[0])).map((slot) => slot.name),
    };
  };

  const outcome = (path: readonly string[]) => outcomes[keyOf(path)] ?? null;

  return {
    gate,
    slots,
    primary: ready.find((slot) => slot.self) ?? ready[0] ?? null,
    field,
    outcome,
    write: (path, value) => enqueue(path, field(path).values.map((entry) => ({ ...entry, value }))),
    writeEach: enqueue,
    retry: (path) => {
      const last = outcome(path);
      if (last?.status === "failed") enqueue(path, last.failures.map(({ id, name, value }) => ({ id, name, value })));
    },
    reload: (id) => load(id, true),
  };
}

export function AppProvider({ initial, device, children }: { initial: SettingsMeta; device: string | null; children: ReactNode }) {
  const [meta, setMeta] = useState(initial);
  const fleet = useFleetState();
  const workspace = useWorkspaceState(device, fleet, meta, setMeta);
  const updateSelf = useCallback((update: SelfUpdate) => setMeta((current) => ({ ...current, ...update })), []);
  return <AppContext.Provider value={{ meta, updateSelf, fleet, workspace }}>{children}</AppContext.Provider>;
}

export function useSelfName() {
  const { fleet } = useApp();
  return fleet.fleet?.devices.find((device) => device.self)?.name ?? null;
}
