import { Check, Layers, RotateCcw } from "lucide-react";
import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { href, navigate, useRoute } from "../router";
import { readPath, same } from "../settings-path";
import { isReady, useApp, useSelfName, type FailedSlot, type Outcome } from "../state";
import { Badge, Button, cn, endsTextSelection, Notice, PopUpButton, Spinner, useToast, type PopUpOption } from "./ui";

const ALL_DEVICES = "";

export function ScopePicker({ device }: { device: string | null }) {
  const { t } = useTranslation();
  const { fleet } = useApp();
  const route = useRoute();
  const id = useId();
  const selfName = useSelfName();
  const peers = fleet.fleet?.devices.filter((entry) => entry.paired) ?? [];
  const value = device ?? ALL_DEVICES;
  const known = value === "self" || value === ALL_DEVICES || peers.some((peer) => peer.id === value);

  return (
    <div className="flex min-w-0 items-center gap-2">
      <label htmlFor={id} className="text-caption text-muted-foreground">
        {t("dash.scope.label")}
      </label>
      <PopUpButton
        id={id}
        label={t("dash.scope.label")}
        value={value}
        onChange={(next) => navigate(href(route.path, { ...Object.fromEntries(route.params), device: next }))}
        className="max-w-60"
        options={[
          ...(peers.length > 0 || value === ALL_DEVICES ? [{ value: ALL_DEVICES, label: t("dash.scope.all", { count: peers.length + 1 }) }] : []),
          { value: "self", label: selfName ? t("dash.device.thisNamed", { name: selfName }) : t("dash.device.thisDevice") },
          ...peers.map((peer) => ({ value: peer.id, label: peer.reachable ? peer.name : t("dash.device.unreachableNamed", { name: peer.name }) })),
          ...(known ? [] : [{ value, label: t("dash.device.unknown") }]),
        ]}
      />
      {fleet.loading && <Spinner />}
    </div>
  );
}

export function useListText() {
  const { i18n } = useTranslation();
  return (items: string[]) => new Intl.ListFormat(i18n.language, { type: "conjunction" }).format(items);
}

export function useUndoToast() {
  const { t } = useTranslation();
  const notify = useToast();
  return (text: string, undo: () => void) => notify(text, { action: { label: t("dash.common.undo"), run: undo } });
}

type EachDevice = { text: string; options: PopUpOption<string>[]; apply: (id: string) => void };

export function useSetting(path: string[], label: string, format: (value: unknown) => string) {
  const { t } = useTranslation();
  const { meta, workspace } = useApp();
  const listText = useListText();
  const undoToast = useUndoToast();
  const field = workspace.field(path);
  const fallback = readPath(meta.defaults, path);
  const defaultText = format(fallback);
  return {
    field,
    set: (value: unknown) => {
      if (field.mixed || !same(value, field.value)) workspace.write(path, value);
    },
    row: {
      label,
      defaultText,
      modified: field.modified,
      resetLabel: t("dash.settings.reset", { label, value: defaultText }),
      onReset: () => {
        const previous = field.values.filter((entry) => !same(entry.value, fallback));
        workspace.write(path, fallback);
        undoToast(t("dash.settings.resetDone", { label }), () => workspace.writeEach(path, previous));
      },
      eachDevice: field.mixed
        ? {
            text: t("dash.settings.eachDevice", { list: listText(field.values.map((entry) => t("dash.settings.named", { name: entry.name, text: format(entry.value) }))) }),
            options: field.values.map((entry) => ({ value: entry.id, label: entry.name, detail: format(entry.value) })),
            apply: (id: string) => {
              const source = field.values.find((entry) => entry.id === id)!;
              const previous = field.values.filter((entry) => !same(entry.value, source.value));
              workspace.writeEach(path, previous.map((entry) => ({ ...entry, value: source.value })));
              undoToast(t("dash.settings.appliedFrom", { label, name: source.name }), () => workspace.writeEach(path, previous));
            },
          }
        : null,
      warnings: field.unsupported.map((name) => t("dash.settings.unsupported", { name })),
      outcome: workspace.outcome(path),
      onRetry: () => workspace.retry(path),
    },
  };
}

function OutcomeMark({ outcome }: { outcome: Outcome | null }) {
  const { t } = useTranslation();
  return (
    <span aria-live="polite" className="inline-flex items-center">
      {outcome?.status === "saving" && (
        <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
          <Spinner />
          {t("dash.settings.saving")}
        </span>
      )}
      {outcome?.status === "saved" && (
        <>
          <Check aria-hidden className="size-4 text-muted-foreground" />
          <span className="sr-only">{t("dash.settings.saved")}</span>
        </>
      )}
    </span>
  );
}

const RESULT_TONES = { rejected: "critical", unreachable: "warning" } as const;

export function SettingRow({
  label,
  description,
  defaultText,
  modified = false,
  disabled = false,
  resetLabel,
  onReset,
  extraBadge,
  eachDevice,
  warnings = [],
  outcome = null,
  onRetry,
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
  disabled?: boolean;
  resetLabel?: string;
  onReset?: () => void;
  extraBadge?: ReactNode;
  eachDevice?: EachDevice | null;
  warnings?: string[];
  outcome?: Outcome | null;
  onRetry?: () => void;
  control: ReactNode;
  stacked?: boolean;
  inline?: boolean;
  controlId?: string;
  rowClick?: () => void;
}) {
  const { t } = useTranslation();
  const refocus = () => {
    if (controlId) requestAnimationFrame(() => document.getElementById(controlId)?.focus({ preventScroll: true }));
  };
  const mixedIcon = <Layers aria-hidden className="size-3" />;
  const reset = modified && !disabled && onReset && resetLabel && (
    <Button
      variant="ghost"
      size="icon"
      aria-label={resetLabel}
      title={resetLabel}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        onReset();
        refocus();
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
        {eachDevice &&
          (disabled ? (
            <Badge tone="warning" className="gap-1">
              {mixedIcon}
              {t("dash.settings.mixed")}
            </Badge>
          ) : (
            <PopUpButton
              look="badge"
              icon={mixedIcon}
              label={t("dash.settings.applyFrom")}
              heading={t("dash.settings.applyFrom")}
              value={null}
              placeholder={t("dash.settings.mixed")}
              options={eachDevice.options}
              onChange={(id) => {
                eachDevice.apply(id);
                refocus();
              }}
            />
          ))}
        {modified && <Badge>{t("dash.settings.modified")}</Badge>}
        <OutcomeMark outcome={outcome} />
      </div>
      {(description || defaultText) && (
        <p className="mt-0.5 text-caption text-muted-foreground">
          {description}
          {description && defaultText ? " " : ""}
          {defaultText && t("dash.settings.default", { value: defaultText })}
        </p>
      )}
      {eachDevice && <p className="mt-0.5 text-caption text-muted-foreground">{eachDevice.text}</p>}
      {warnings.map((warning) => (
        <p key={warning} className="mt-0.5 text-caption text-warning">
          {warning}
        </p>
      ))}
      {outcome?.status === "failed" && (
        <div role="alert" className="mt-1 flex flex-col items-start gap-1">
          {outcome.failures.map((failure) => (
            <p key={failure.id} className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-caption">
              <Badge tone={RESULT_TONES[failure.result]}>{t(`dash.settings.result.${failure.result}`)}</Badge>
              <span className="min-w-0">{t("dash.settings.named", { name: failure.name, text: failure.reason })}</span>
            </p>
          ))}
          {onRetry && outcome.failures.some((failure) => failure.result === "unreachable") && (
            <Button
              size="sm"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onRetry();
              }}
            >
              {t("dash.common.retry")}
            </Button>
          )}
        </div>
      )}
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

export function PreviewCaption() {
  const { t } = useTranslation();
  const { workspace } = useApp();
  if (!workspace.primary || workspace.slots.filter(isReady).length < 2) return null;
  return <p className="text-caption text-muted-foreground">{t("dash.scope.previewUses", { name: workspace.primary.name })}</p>;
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
  const { workspace, fleet } = useApp();
  const { gate } = workspace;
  if (gate.status === "loading") {
    return (
      <div aria-busy className="grid min-h-48 place-items-center">
        <Spinner label={t("dash.device.loadingSettings")} />
      </div>
    );
  }
  if (gate.status === "error") {
    return (
      <Notice tone="critical" action={<Button onClick={() => fleet.reload()}>{t("dash.common.retry")}</Button>}>
        {t("dash.devices.list.failed", { error: gate.error })}
      </Notice>
    );
  }
  const failed = workspace.slots.filter((slot): slot is FailedSlot => slot.status === "error");
  const notices = failed.map((slot) => (
    <Notice
      key={slot.id}
      tone={gate.status === "failed" ? "critical" : "warning"}
      action={
        <Button loading={slot.retrying} onClick={() => workspace.reload(slot.id)}>
          {t("dash.common.retry")}
        </Button>
      }
    >
      {t(gate.status === "failed" ? "dash.device.loadFailed" : "dash.scope.loadFailed", { name: slot.name, error: slot.error })}
    </Notice>
  ));
  if (gate.status === "failed") return <div className="flex flex-col gap-2">{notices}</div>;
  return (
    <>
      {notices.length > 0 && <div className="mb-4 flex flex-col gap-2">{notices}</div>}
      {children}
    </>
  );
}
