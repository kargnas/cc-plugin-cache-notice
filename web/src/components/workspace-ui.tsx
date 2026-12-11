import { RotateCcw } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { href, navigate, useRoute } from "../router";
import { useApp, useSelfName } from "../state";
import { Badge, Button, cn, Dialog, endsTextSelection, Notice, PopUpButton, Spinner } from "./ui";

export function DeviceSwitcher({ device }: { device: string | null }) {
  const { t } = useTranslation();
  const { fleet, workspace } = useApp();
  const route = useRoute();
  const id = useId();
  const [pending, setPending] = useState<string | null>(null);
  const selfName = useSelfName();
  const peers = fleet.fleet?.devices.filter((entry) => entry.paired) ?? [];
  const value = device ?? "self";
  const known = value === "self" || peers.some((peer) => peer.id === value);

  const go = (next: string) => {
    workspace.discard();
    navigate(href(route.path, { ...Object.fromEntries(route.params), device: next === "self" ? null : next }));
  };
  const choose = (next: string) => (workspace.dirty > 0 ? setPending(next) : go(next));
  const pendingName = pending === "self" ? (selfName ?? t("dash.device.thisDevice")) : peers.find((peer) => peer.id === pending)?.name;

  return (
    <div className="flex min-w-0 items-center gap-2">
      <label htmlFor={id} className="text-caption text-muted-foreground">
        {t("dash.device.label")}
      </label>
      <PopUpButton
        id={id}
        label={t("dash.device.label")}
        value={value}
        onChange={choose}
        className="max-w-60"
        options={[
          { value: "self", label: selfName ? t("dash.device.thisNamed", { name: selfName }) : t("dash.device.thisDevice") },
          ...peers.map((peer) => ({ value: peer.id, label: peer.reachable ? peer.name : t("dash.device.unreachableNamed", { name: peer.name }) })),
          ...(known ? [] : [{ value, label: t("dash.device.unknown") }]),
        ]}
      />
      {fleet.loading && <Spinner />}
      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        alert
        title={t("dash.save.switchTitle")}
        description={t("dash.save.switchBody", { count: workspace.dirty, name: pendingName ?? "" })}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)}>
              {t("dash.save.keepEditing")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const next = pending as string;
                setPending(null);
                go(next);
              }}
            >
              {t("dash.save.discardAndSwitch")}
            </Button>
          </>
        }
      />
    </div>
  );
}

export function SettingRow({
  label,
  description,
  defaultText,
  modified = false,
  unsaved = false,
  resetLabel,
  onReset,
  extraBadge,
  blocked,
  control,
  stacked = false,
  inline = false,
  controlId,
  rowClick,
}: {
  label: string;
  description?: ReactNode;
  defaultText?: string | null;
  modified?: boolean;
  unsaved?: boolean;
  resetLabel?: string;
  onReset?: () => void;
  extraBadge?: ReactNode;
  blocked?: string | null;
  control: ReactNode;
  stacked?: boolean;
  inline?: boolean;
  controlId?: string;
  rowClick?: () => void;
}) {
  const { t } = useTranslation();
  const reset = modified && onReset && resetLabel && (
    <Button
      variant="ghost"
      size="icon"
      aria-label={resetLabel}
      title={resetLabel}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        onReset();
        if (controlId) requestAnimationFrame(() => document.getElementById(controlId)?.focus({ preventScroll: true }));
      }}
    >
      <RotateCcw aria-hidden className="text-muted-foreground" />
    </Button>
  );
  const text = (
    <div className="min-w-0 flex-1">
      <div className="flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1">
        {controlId && !rowClick ? (
          <label htmlFor={controlId} className="text-body font-medium">
            {label}
          </label>
        ) : (
          <span className="text-body font-medium">{label}</span>
        )}
        {extraBadge}
        {modified && <Badge>{t("dash.settings.modified")}</Badge>}
        {unsaved && <Badge tone="warning">{t("dash.settings.unsaved")}</Badge>}
      </div>
      {(description || defaultText) && (
        <p className="mt-0.5 text-caption text-muted-foreground">
          {description}
          {description && defaultText ? " " : ""}
          {defaultText && t("dash.settings.default", { value: defaultText })}
        </p>
      )}
      {blocked && <p className="mt-0.5 text-caption text-warning">{blocked}</p>}
    </div>
  );
  return (
    <div
      onClick={rowClick && ((event) => !endsTextSelection(event.currentTarget) && rowClick())}
      className={cn("@container flex min-w-0 gap-x-3 gap-y-2 p-3", stacked ? "flex-col" : inline ? "flex-row items-center" : "flex-col @md:flex-row @md:items-center")}
    >
      {stacked ? (
        <>
          <div className="flex min-w-0 items-start gap-2">
            {text}
            {reset}
          </div>
          {control}
        </>
      ) : (
        <>
          {text}
          <div className={cn("flex shrink-0 items-center gap-2", inline ? "flex-row-reverse" : "@md:flex-row-reverse")}>
            {control}
            {reset}
          </div>
        </>
      )}
    </div>
  );
}

export function RowGroup({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="min-w-0">
      {(title || actions) && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          {title && <h3 className="text-caption font-medium text-muted-foreground">{title}</h3>}
          {actions}
        </div>
      )}
      <div className="divide-y rounded-xl border bg-card shadow-card dark:shadow-none">{children}</div>
    </section>
  );
}

export function WorkspaceGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { workspace } = useApp();
  if (workspace.state.status === "loading") {
    return (
      <div aria-busy className="grid min-h-48 place-items-center">
        <Spinner label={t("dash.device.loadingSettings")} />
      </div>
    );
  }
  if (workspace.state.status === "error") {
    return (
      <Notice tone="critical" action={<Button onClick={workspace.reload}>{t("dash.common.retry")}</Button>}>
        {t("dash.device.loadFailed", { error: workspace.state.error })}
      </Notice>
    );
  }
  return <>{children}</>;
}

const RESULT_TONES = { ok: "neutral", rejected: "critical", unreachable: "warning" } as const;

export function SaveBar() {
  const { t } = useTranslation();
  const { workspace, fleet } = useApp();
  const selfName = useSelfName();
  const [also, setAlso] = useState<string[]>([]);
  const { target, dirty, invalid, saving, results } = workspace;

  useEffect(() => setAlso([]), [target.id]);

  const candidates = [
    ...(target.self ? [] : [{ id: "self", name: selfName ? t("dash.device.thisNamed", { name: selfName }) : t("dash.device.thisDevice"), reachable: true }]),
    ...(fleet.fleet?.devices.filter((entry) => entry.paired && entry.id !== target.id) ?? []),
  ];
  if (dirty === 0 && !results) return null;

  const toggle = (id: string, checked: boolean) => setAlso((list) => (checked ? [...list, id] : list.filter((entry) => entry !== id)));
  const nameOf = (id: string, name: string | null) => name ?? (id === "self" ? (selfName ?? t("dash.device.thisDevice")) : id.slice(0, 8));

  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-8 border-t bg-card px-[max(1rem,env(safe-area-inset-left))] py-3 max-md:pointer-coarse:bottom-[calc(3.5rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3">
        {results && (
          <div role="status" className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-caption font-medium text-muted-foreground">{t("dash.save.resultsTitle")}</span>
              {dirty === 0 && (
                <Button size="sm" variant="ghost" onClick={workspace.clearResults}>
                  {t("dash.common.dismiss")}
                </Button>
              )}
            </div>
            <ul className="flex flex-col gap-1 select-text">
              {results.map((result) => (
                <li key={result.id} className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-body">
                  <span className="font-medium">{nameOf(result.id, result.name)}</span>
                  <Badge tone={RESULT_TONES[result.result]}>{t(`dash.save.result.${result.result}`)}</Badge>
                  {result.reason && <span className="min-w-0 text-caption text-muted-foreground">{result.reason}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
        {dirty > 0 && candidates.length > 0 && (
          <fieldset className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <legend className="float-left mr-1 text-caption text-muted-foreground">{t("dash.save.alsoApply")}</legend>
            {candidates.map((candidate) => (
              <label key={candidate.id} className="relative inline-flex min-h-7 items-center gap-2 text-body any-pointer-coarse:min-h-10">
                <input type="checkbox" checked={also.includes(candidate.id)} onChange={(event) => toggle(candidate.id, event.target.checked)} className="size-4 accent-primary" />
                <span>{candidate.reachable ? candidate.name : t("dash.device.unreachableNamed", { name: candidate.name })}</span>
              </label>
            ))}
          </fieldset>
        )}
        {dirty > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span aria-live="polite" className={cn("text-body", invalid.length ? "text-warning" : "text-muted-foreground")}>
              {invalid.length ? t("dash.save.invalid", { count: invalid.length }) : t("dash.save.unsaved", { count: dirty })}
            </span>
            <div className="flex flex-1 justify-end gap-2">
              <Button variant="secondary" onClick={workspace.discard} disabled={saving} className="pointer-coarse:flex-3 sm:pointer-coarse:flex-none">
                {t("dash.save.discard")}
              </Button>
              <Button variant="primary" loading={saving} disabled={invalid.length > 0} onClick={() => workspace.save(also)} className="pointer-coarse:flex-7 sm:pointer-coarse:flex-none">
                {also.length ? t("dash.save.saveMany", { count: also.length + 1 }) : t("dash.save.save")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
