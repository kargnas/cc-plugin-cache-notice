import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, errorText, type ApplyResult, type Fleet, type PeerSettings, type Settings, type SettingsMeta } from "./api";
import { applyLanguage } from "./i18n";
import { changeCount, changedPatch, rebase } from "./settings-draft";

type FleetState = { fleet: Fleet | null; loading: boolean; error: string | null; reload: (discover?: boolean) => Promise<Fleet | null> };

type Target = { id: string; self: boolean };

type Loaded = { saved: Settings; draft: Settings; ntfyTokenSet: boolean; keys: string[] | null };

export type Workspace = {
  target: Target;
  state: { status: "loading" } | { status: "error"; error: string } | ({ status: "ready" } & Loaded);
  dirty: number;
  invalid: string[];
  saving: boolean;
  results: ApplyResult[] | null;
  setDraft: (update: (draft: Settings) => Settings) => void;
  setInvalid: (field: string, invalid: boolean) => void;
  discard: () => void;
  save: (also: string[]) => Promise<void>;
  reload: () => void;
  clearResults: () => void;
  syncSaved: (settings: Settings, extra?: Partial<Loaded>) => void;
};

type AppState = { meta: SettingsMeta; setMeta: (meta: SettingsMeta) => void; fleet: FleetState; workspace: Workspace };

const AppContext = createContext<AppState | null>(null);

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp needs AppProvider");
  return value;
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

function useWorkspaceState(target: Target, meta: SettingsMeta, setMeta: (meta: SettingsMeta) => void): Workspace {
  const [state, setState] = useState<Workspace["state"]>(() => (target.self ? { status: "ready", saved: meta.settings, draft: meta.settings, ntfyTokenSet: meta.ntfyTokenSet, keys: null } : { status: "loading" }));
  const [invalidFields, setInvalidFields] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [results, setResults] = useState<ApplyResult[] | null>(null);
  const [generation, setGeneration] = useState(0);
  const metaRef = useRef(meta);
  metaRef.current = meta;
  const startedReady = useRef(target.self);

  useEffect(() => {
    let current = true;
    setInvalidFields([]);
    setResults(null);
    if (startedReady.current) {
      startedReady.current = false;
      return;
    }
    if (target.self) {
      setState({ status: "loading" });
      api
        .get<SettingsMeta>("api/settings")
        .then((fresh) => {
          if (!current) return;
          setMeta(fresh);
          setState({ status: "ready", saved: fresh.settings, draft: fresh.settings, ntfyTokenSet: fresh.ntfyTokenSet, keys: null });
        })
        .catch((failure) => current && setState({ status: "error", error: errorText(failure) }));
    } else {
      setState({ status: "loading" });
      api
        .get<PeerSettings>(`api/fleet/peers/${encodeURIComponent(target.id)}/settings`)
        .then((peer) => current && setState({ status: "ready", saved: peer.settings, draft: peer.settings, ntfyTokenSet: peer.ntfyTokenSet, keys: peer.keys }))
        .catch((failure) => current && setState({ status: "error", error: errorText(failure) }));
    }
    return () => {
      current = false;
    };
  }, [target.id, target.self, generation, setMeta]);

  const patch = state.status === "ready" ? changedPatch(state.saved, state.draft) : {};
  const dirty = changeCount(patch);

  const setDraft = useCallback((update: (draft: Settings) => Settings) => {
    setResults(null);
    setState((previous) => (previous.status === "ready" ? { ...previous, draft: update(previous.draft) } : previous));
  }, []);

  const setInvalid = useCallback((field: string, invalid: boolean) => {
    setInvalidFields((list) => (invalid ? (list.includes(field) ? list : [...list, field]) : list.filter((name) => name !== field)));
  }, []);

  const syncSaved = useCallback((settings: Settings, extra: Partial<Loaded> = {}) => {
    setState((previous) => (previous.status === "ready" ? { ...previous, ...extra, saved: settings, draft: rebase(previous.saved, previous.draft, settings) } : previous));
  }, []);

  const save = async (also: string[]) => {
    if (state.status !== "ready" || dirty === 0) return;
    setSaving(true);
    setResults(null);
    try {
      const targets = [target.self ? "self" : target.id, ...also];
      const { results: answers } = await api.post<{ results: ApplyResult[] }>("api/fleet/apply", { targets, patch });
      const own = answers[0];
      if (own.result === "ok" && own.settings) {
        const previousLanguage = state.saved.language;
        setState({ ...state, saved: own.settings, draft: own.settings });
        if (target.self) {
          setMeta({ ...metaRef.current, settings: own.settings });
          if (own.settings.language !== previousLanguage) await applyLanguage(own.settings.language);
        }
      }
      setResults(answers);
    } catch (failure) {
      setResults([{ id: target.id, name: null, result: "rejected", reason: errorText(failure) }]);
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    setInvalidFields([]);
    setResults(null);
    if (state.status === "ready") setState({ ...state, draft: state.saved });
  };

  return {
    target,
    state,
    dirty,
    invalid: invalidFields,
    saving,
    results,
    setDraft,
    setInvalid,
    discard,
    save,
    reload: () => setGeneration((value) => value + 1),
    clearResults: () => setResults(null),
    syncSaved,
  };
}

export function AppProvider({ initial, deviceId, children }: { initial: SettingsMeta; deviceId: string | null; children: ReactNode }) {
  const [meta, setMeta] = useState(initial);
  const fleet = useFleetState();
  const target = useMemo<Target>(() => (deviceId ? { id: deviceId, self: false } : { id: "self", self: true }), [deviceId]);
  const workspace = useWorkspaceState(target, meta, setMeta);

  useEffect(() => {
    if (workspace.dirty === 0) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [workspace.dirty]);

  return <AppContext.Provider value={{ meta, setMeta, fleet, workspace }}>{children}</AppContext.Provider>;
}

export function useSelfName() {
  const { fleet } = useApp();
  return fleet.fleet?.devices.find((device) => device.self)?.name ?? null;
}

export function useTargetName() {
  const { fleet, workspace } = useApp();
  if (workspace.target.self) return fleet.fleet?.devices.find((device) => device.self)?.name ?? null;
  return fleet.fleet?.devices.find((device) => device.id === workspace.target.id)?.name ?? null;
}
