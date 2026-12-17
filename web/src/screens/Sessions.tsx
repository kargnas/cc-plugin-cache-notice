import { Check, GitBranch, Monitor, RefreshCw, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { shortModel } from "../../../src/lines.mjs";
import { api, errorText, type SessionDefaults, type SessionEntry, type SessionOverridePatch, type SessionOverrides, type SessionsDevice, type SessionsResponse, type UnreachableDevice } from "../api";
import { Badge, Button, buttonClass, Card, cn, Notice, PopUpButton, Spinner, useNow } from "../components/ui";
import { ScopePicker, useListText, useUndoToast } from "../components/workspace-ui";
import { href } from "../router";
import { useApp } from "../state";

const DEFAULT_OPTION = "default";
const SAVED_MS = 2_000;

type RowStatus = { kind: "saving" } | { kind: "saved" } | { kind: "error"; error: string; patch: SessionOverridePatch };
type LoadState =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "ready"; sessions: SessionEntry[]; devices: SessionsDevice[]; unreachable: UnreachableDevice[] };

const rowKey = (session: Pick<SessionEntry, "device" | "id">) => `${session.device}:${session.id}`;

function relativeTime(iso: string | null, now: number, language: string) {
  if (!iso) return null;
  const seconds = Math.round((Date.parse(iso) - now) / 1000);
  const format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  if (Math.abs(seconds) < 60) return format.format(seconds, "second");
  if (Math.abs(seconds) < 3600) return format.format(Math.round(seconds / 60), "minute");
  if (Math.abs(seconds) < 86_400) return format.format(Math.round(seconds / 3600), "hour");
  return format.format(Math.round(seconds / 86_400), "day");
}

function mergeOverrides(current: SessionOverrides, patch: SessionOverridePatch): SessionOverrides {
  const next: SessionOverrides = { ...current };
  for (const key of ["responseLines", "notifyOnToolResponses", "notifyOnFinalResponse"] as const) {
    if (!(key in patch)) continue;
    const value = patch[key];
    if (value === null || value === undefined) delete next[key];
    else (next as Record<string, unknown>)[key] = value;
  }
  return next;
}

function boolValue(value: boolean | undefined) {
  return value === undefined ? DEFAULT_OPTION : value ? "true" : "false";
}

function parseBoolOption(value: string) {
  return value === DEFAULT_OPTION ? null : value === "true";
}

function SessionRow({
  session,
  defaults,
  showDevice,
  now,
  status,
  onPatch,
  onReset,
}: {
  session: SessionEntry;
  defaults: SessionDefaults;
  showDevice: boolean;
  now: number;
  status: RowStatus | null;
  onPatch: (patch: SessionOverridePatch) => void;
  onReset: () => void;
}) {
  const { t, i18n } = useTranslation();
  const baseId = useId();
  const linesId = `${baseId}-lines`;
  const toolsId = `${baseId}-tools`;
  const finalId = `${baseId}-final`;
  const overrides = session.overrides;
  const hasOverrides = Object.keys(overrides).length > 0;
  const effectiveLines = overrides.responseLines ?? defaults.responseLines;
  const linesOff = effectiveLines === "off";
  const lastSeen = relativeTime(session.lastSeenAt, now, i18n.language);
  const resetLabel = t("dash.sessions.resetRow", { name: session.project ?? session.id });

  return (
    <div className="@container flex flex-col gap-3 p-3">
      <div className="flex min-w-0 items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-body font-medium wrap-anywhere select-text">{session.project ?? t("dash.sessions.unknownProject")}</span>
            {session.gitBranch && (
              <span className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 font-mono text-micro text-muted-foreground select-text">
                <GitBranch aria-hidden className="size-3 shrink-0" />
                <span className="truncate">{session.gitBranch}</span>
              </span>
            )}
            {showDevice && (
              <span className="inline-flex h-5 max-w-full min-w-0 items-center gap-1 rounded-md border px-1.5 text-micro font-medium text-muted-foreground select-text">
                <Monitor aria-hidden className="size-3 shrink-0" />
                <span className="truncate">{session.deviceName}</span>
              </span>
            )}
            {hasOverrides && <Badge>{t("dash.settings.modified")}</Badge>}
            <span aria-live="polite" className="inline-flex items-center">
              {status?.kind === "saving" && (
                <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
                  <Spinner />
                  {t("dash.settings.saving")}
                </span>
              )}
              {status?.kind === "saved" && (
                <>
                  <Check aria-hidden className="size-4 text-muted-foreground" />
                  <span className="sr-only">{t("dash.settings.saved")}</span>
                </>
              )}
            </span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption text-muted-foreground">
            {session.model && <span className="font-mono select-text">{shortModel(session.model)}</span>}
            {lastSeen && <span className="select-text">{lastSeen}</span>}
            <code className="font-mono text-micro break-all select-text">{session.id}</code>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={resetLabel}
          title={resetLabel}
          disabled={!hasOverrides}
          tabIndex={hasOverrides ? 0 : -1}
          aria-hidden={!hasOverrides || undefined}
          className={cn(!hasOverrides && "invisible")}
          onClick={() => {
            onReset();
            requestAnimationFrame(() => document.getElementById(linesId)?.focus({ preventScroll: true }));
          }}
        >
          <RotateCcw aria-hidden className="text-muted-foreground" />
        </Button>
      </div>

      <div className="grid gap-3 @xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor={linesId} className="text-caption text-muted-foreground">
            {t("dash.settings.field.responseLines.label")}
          </label>
          <PopUpButton
            id={linesId}
            label={t("dash.settings.field.responseLines.label")}
            value={overrides.responseLines ?? DEFAULT_OPTION}
            onChange={(value) => onPatch({ responseLines: value === DEFAULT_OPTION ? null : (value as SessionOverrides["responseLines"]) })}
            className="w-full"
            options={[
              { value: DEFAULT_OPTION, label: t("dash.sessions.defaultValue", { value: t(`dash.settings.field.responseLines.option.${defaults.responseLines}`) }) },
              { value: "off", label: t("dash.settings.field.responseLines.option.off"), separatorBefore: true },
              { value: "breaks", label: t("dash.settings.field.responseLines.option.breaks") },
              { value: "all", label: t("dash.settings.field.responseLines.option.all") },
            ]}
          />
        </div>

        <div className={cn("flex min-w-0 flex-col gap-1 transition-opacity", linesOff && "opacity-60")}>
          <label htmlFor={toolsId} className="text-caption text-muted-foreground">
            {t("dash.settings.field.notifyOnToolResponses.label")}
          </label>
          <PopUpButton
            id={toolsId}
            label={t("dash.settings.field.notifyOnToolResponses.label")}
            value={boolValue(overrides.notifyOnToolResponses)}
            onChange={(value) => onPatch({ notifyOnToolResponses: parseBoolOption(value) })}
            className="w-full"
            options={[
              { value: DEFAULT_OPTION, label: t("dash.sessions.defaultValue", { value: t(defaults.notifyOnToolResponses ? "dash.common.on" : "dash.common.off") }) },
              { value: "true", label: t("dash.common.on"), separatorBefore: true },
              { value: "false", label: t("dash.common.off") },
            ]}
          />
        </div>

        <div className={cn("flex min-w-0 flex-col gap-1 transition-opacity", linesOff && "opacity-60")}>
          <label htmlFor={finalId} className="text-caption text-muted-foreground">
            {t("dash.settings.field.notifyOnFinalResponse.label")}
          </label>
          <PopUpButton
            id={finalId}
            label={t("dash.settings.field.notifyOnFinalResponse.label")}
            value={boolValue(overrides.notifyOnFinalResponse)}
            onChange={(value) => onPatch({ notifyOnFinalResponse: parseBoolOption(value) })}
            className="w-full"
            options={[
              { value: DEFAULT_OPTION, label: t("dash.sessions.defaultValue", { value: t(defaults.notifyOnFinalResponse ? "dash.common.on" : "dash.common.off") }) },
              { value: "true", label: t("dash.common.on"), separatorBefore: true },
              { value: "false", label: t("dash.common.off") },
            ]}
          />
        </div>
      </div>

      {status?.kind === "error" && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-caption text-destructive select-text">
          <span className="min-w-0 flex-1">{status.error}</span>
          <Button size="sm" variant="ghost" onClick={() => onPatch(status.patch)}>
            {t("dash.common.retry")}
          </Button>
        </div>
      )}
    </div>
  );
}

export function Sessions({ device }: { device: string | null }) {
  const { t } = useTranslation();
  const { meta } = useApp();
  const listText = useListText();
  const undoToast = useUndoToast();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [generation, setGeneration] = useState(0);
  const [statuses, setStatuses] = useState<Record<string, RowStatus>>({});
  const queues = useRef(new Map<string, Promise<void>>());
  const timers = useRef(new Map<string, number>());
  const stamps = useRef({ next: 0, latest: new Map<string, number>() });
  const now = useNow(state.status === "ready" && state.sessions.length > 0);

  useEffect(() => {
    let current = true;
    const query = device ? `?device=${encodeURIComponent(device)}` : "";
    setState({ status: "loading" });
    setStatuses({});
    for (const timer of timers.current.values()) window.clearTimeout(timer);
    timers.current.clear();
    api
      .get<SessionsResponse>(`api/fleet/sessions${query}`)
      .then((data) => current && setState({ status: "ready", ...data }))
      .catch((failure) => current && setState({ status: "error", error: errorText(failure) }));
    return () => {
      current = false;
    };
  }, [device, generation]);

  useEffect(
    () => () => {
      for (const timer of timers.current.values()) window.clearTimeout(timer);
    },
    [],
  );

  const patchSession = useCallback((sessionDevice: string, id: string, patch: SessionOverridePatch) => {
    const key = rowKey({ device: sessionDevice, id });
    const stamp = (stamps.current.next += 1);
    stamps.current.latest.set(key, stamp);
    window.clearTimeout(timers.current.get(key));
    setState((current) =>
      current.status === "ready"
        ? { ...current, sessions: current.sessions.map((item) => (rowKey(item) === key ? { ...item, overrides: mergeOverrides(item.overrides, patch) } : item)) }
        : current,
    );
    setStatuses((all) => ({ ...all, [key]: { kind: "saving" } }));

    const run = async () => {
      try {
        const { session } = await api.patch<{ session: SessionEntry }>(`api/fleet/sessions/${encodeURIComponent(sessionDevice)}/${encodeURIComponent(id)}`, { patch });
        if (stamps.current.latest.get(key) !== stamp) return;
        setState((current) =>
          current.status === "ready"
            ? { ...current, sessions: current.sessions.map((item) => (rowKey(item) === key ? session : item)) }
            : current,
        );
        setStatuses((all) => ({ ...all, [key]: { kind: "saved" } }));
        timers.current.set(
          key,
          window.setTimeout(
            () =>
              setStatuses((all) => {
                if (all[key]?.kind !== "saved") return all;
                const next = { ...all };
                delete next[key];
                return next;
              }),
            SAVED_MS,
          ),
        );
      } catch (failure) {
        if (stamps.current.latest.get(key) !== stamp) return;
        setStatuses((all) => ({ ...all, [key]: { kind: "error", error: errorText(failure), patch } }));
        const fresh = await api.get<SessionsResponse>(`api/fleet/sessions?device=${encodeURIComponent(sessionDevice)}`).catch(() => null);
        if (fresh && stamps.current.latest.get(key) === stamp) {
          const serverItem = fresh.sessions.find((item) => rowKey(item) === key);
          if (serverItem) {
            setState((current) =>
              current.status === "ready"
                ? { ...current, sessions: current.sessions.map((item) => (rowKey(item) === key ? serverItem : item)) }
                : current,
            );
          }
        }
      }
    };

    const job = (queues.current.get(key) ?? Promise.resolve()).then(run);
    queues.current.set(key, job);
    void job.finally(() => {
      if (queues.current.get(key) === job) queues.current.delete(key);
    });
  }, []);

  const fallbackDefaults: SessionDefaults = {
    enabled: meta.settings.enabled,
    responseLines: meta.settings.responseLines,
    notifyOnToolResponses: meta.settings.notifyOnToolResponses,
    notifyOnFinalResponse: meta.settings.notifyOnFinalResponse,
  };
  const defaultsByDevice = new Map<string, SessionDefaults>(state.status === "ready" ? state.devices.map((item) => [item.id, item.defaults]) : []);
  const disabledDevices = state.status === "ready" ? state.devices.filter((item) => !item.defaults.enabled) : [];
  const showDevice = state.status === "ready" && device === null && (state.devices.length > 1 || state.unreachable.length > 0);
  const allUnreachable = state.status === "ready" && state.devices.length === 0 && state.unreachable.length > 0;

  return (
    <div className="flex flex-col gap-4 pb-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-title font-semibold">{t("dash.sessions.title")}</h1>
          <p className="mt-0.5 text-caption text-muted-foreground">{t("dash.sessions.help")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScopePicker device={device} />
          <Button variant="ghost" size="icon" aria-label={t("dash.sessions.refresh")} title={t("dash.sessions.refresh")} loading={state.status === "loading"} onClick={() => setGeneration((value) => value + 1)}>
            {state.status !== "loading" && <RefreshCw aria-hidden />}
          </Button>
        </div>
      </div>

      {state.status === "ready" && disabledDevices.length > 0 && (
        <Notice
          tone="warning"
          action={
            <a href={href(["settings", "notices"], { device })} className={buttonClass("outline", "sm")}>
              {t("dash.sessions.openNotices")}
            </a>
          }
        >
          {disabledDevices.length === state.devices.length
            ? t("dash.sessions.globalOff")
            : t("dash.sessions.globalOffSome", { devices: listText(disabledDevices.map((item) => item.name)) })}
        </Notice>
      )}

      {state.status === "ready" && state.unreachable.length > 0 && (
        <Notice
          tone={allUnreachable ? "critical" : "warning"}
          action={allUnreachable ? <Button onClick={() => setGeneration((value) => value + 1)}>{t("dash.common.retry")}</Button> : undefined}
        >
          <ul className="flex flex-col gap-0.5">
            {state.unreachable.map((item) => (
              <li key={item.id}>{t("dash.sessions.unreachable", { name: item.name, reason: item.reason })}</li>
            ))}
          </ul>
        </Notice>
      )}

      {state.status === "loading" && (
        <div aria-busy className="grid min-h-48 place-items-center">
          <Spinner label={t("dash.sessions.loading")} />
        </div>
      )}

      {state.status === "error" && (
        <Notice tone="critical" action={<Button onClick={() => setGeneration((value) => value + 1)}>{t("dash.common.retry")}</Button>}>
          {t("dash.sessions.failed", { error: state.error })}
        </Notice>
      )}

      {state.status === "ready" && !allUnreachable && state.sessions.length === 0 && (
        <Card className="p-4">
          <p className="text-body text-muted-foreground">{t("dash.sessions.empty")}</p>
        </Card>
      )}

      {state.status === "ready" && state.sessions.length > 0 && (
        <Card className="divide-y">
          {state.sessions.map((session) => {
            const key = rowKey(session);
            return (
              <SessionRow
                key={key}
                session={session}
                defaults={defaultsByDevice.get(session.device) ?? fallbackDefaults}
                showDevice={showDevice}
                now={now}
                status={statuses[key] ?? null}
                onPatch={(patch) => patchSession(session.device, session.id, patch)}
                onReset={() => {
                  const previous: SessionOverridePatch = {
                    responseLines: session.overrides.responseLines ?? null,
                    notifyOnToolResponses: session.overrides.notifyOnToolResponses ?? null,
                    notifyOnFinalResponse: session.overrides.notifyOnFinalResponse ?? null,
                  };
                  patchSession(session.device, session.id, { responseLines: null, notifyOnToolResponses: null, notifyOnFinalResponse: null });
                  undoToast(t("dash.sessions.resetDone", { name: session.project ?? session.id }), () => patchSession(session.device, session.id, previous));
                }}
              />
            );
          })}
        </Card>
      )}
    </div>
  );
}
