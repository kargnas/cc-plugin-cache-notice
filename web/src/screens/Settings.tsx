import { Check, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CAUSE_KINDS } from "../../../src/causes.mjs";
import { previewLines } from "../../../src/server/samples.mjs";
import { api, errorText, RequestError, type Settings } from "../api";
import { LinesField, NumberField, TextField } from "../components/fields";
import { Badge, Card, Checkbox, cn, FIELD, Notice, PopUpButton, Segmented, Spinner, Switch } from "../components/ui";
import { PreviewCaption, RowGroup, ScopePicker, SettingRow, useSetting, useUndoToast, WorkspaceGate } from "../components/workspace-ui";
import { href, navigate, type Route } from "../router";
import { isReady, supports, useApp } from "../state";
import { THEMES, useTheme } from "../theme";
import { CATEGORIES, DEFS, type Category, type Def } from "./settings-defs";
import { ZgapPanel } from "./ZgapPanel";

const PREVIEW_CATEGORIES: Category[] = ["notices", "appearance"];

function webAddress(text: string) {
  try {
    return ["http:", "https:"].includes(new URL(text).protocol);
  } catch {
    return false;
  }
}

function useIsModified() {
  const { workspace } = useApp();
  const [theme] = useTheme();
  return (def: Def) => (def.control.kind === "theme" ? theme !== "system" : workspace.field(def.path).modified);
}

export function useChangedCount() {
  const { workspace } = useApp();
  const isModified = useIsModified();
  if (workspace.gate.status !== "ready") return null;
  return (category: Category) => DEFS.filter((def) => def.category === category && isModified(def)).length;
}

function useLabels() {
  const { t } = useTranslation();
  const { meta } = useApp();
  const optionLabel = (def: Def, option: string) => t(`dash.settings.field.${def.id}.option.${option}`);
  const causeLabel = (kind: string) => t(`dash.report.cause.${kind}.label`);
  const valueText = (def: Def, value: unknown): string => {
    switch (def.control.kind) {
      case "switch":
        return t(value ? "dash.common.on" : "dash.common.off");
      case "select":
      case "segmented":
        return optionLabel(def, String(value));
      case "language":
        return meta.languages.find(({ code }) => code === value)?.name ?? String(value);
      case "number":
        return `${Number(value).toLocaleString()}${def.control.suffix ?? ""}`;
      case "lines":
        return (value as string[]).length ? (value as string[]).join(", ") : t("dash.common.none");
      case "causes":
        return (value as string[]).length ? (value as string[]).map(causeLabel).join(", ") : t("dash.common.none");
      case "theme":
        return t(`dash.settings.field.theme.option.${value}`);
      case "url":
        return String(value);
    }
  };
  return { optionLabel, causeLabel, valueText, label: (def: Def) => t(`dash.settings.field.${def.id}.label`) };
}

type DeviceValue = { id: string; name: string; value: unknown };

function CauseChecklist({ path, label, values, disabled }: { path: string[]; label: string; values: DeviceValue[]; disabled: boolean }) {
  const { workspace } = useApp();
  const { causeLabel } = useLabels();
  const lists = values.map((entry) => ({ ...entry, value: entry.value as string[] }));
  const toggle = (kind: string, on: boolean) =>
    workspace.writeEach(
      path,
      lists.filter((entry) => entry.value.includes(kind) !== on).map((entry) => ({ ...entry, value: on ? CAUSE_KINDS.filter((item) => item === kind || entry.value.includes(item)) : entry.value.filter((item) => item !== kind) })),
    );
  return (
    <div role="group" aria-label={label} className="grid gap-x-4 @md:grid-cols-2 @2xl:grid-cols-3">
      {CAUSE_KINDS.map((kind) => {
        const count = lists.filter((entry) => entry.value.includes(kind)).length;
        return <Checkbox key={kind} label={causeLabel(kind)} checked={count > 0 && count === lists.length} mixed={count > 0 && count < lists.length} disabled={disabled} onChange={(on) => toggle(kind, on)} />;
      })}
    </div>
  );
}

function Description({ def, showPath }: { def: Def; showPath: boolean }) {
  const { t } = useTranslation();
  return (
    <>
      {showPath && <span className="text-foreground">{t(`dash.settings.category.${def.category}`)} › </span>}
      {t(`dash.settings.field.${def.id}.help`)}
    </>
  );
}

function ThemeRow({ def, showPath }: { def: Def; showPath: boolean }) {
  const { t } = useTranslation();
  const [theme, setTheme] = useTheme();
  const labels = useLabels();
  const undoToast = useUndoToast();
  const label = labels.label(def);
  const defaultText = labels.valueText(def, "system");
  return (
    <SettingRow
      label={label}
      description={<Description def={def} showPath={showPath} />}
      defaultText={defaultText}
      modified={theme !== "system"}
      resetLabel={t("dash.settings.reset", { label, value: defaultText })}
      onReset={() => {
        const previous = theme;
        setTheme("system");
        undoToast(t("dash.settings.resetDone", { label }), () => setTheme(previous));
      }}
      extraBadge={<Badge>{t("dash.settings.thisBrowser")}</Badge>}
      controlId={`setting-${def.id}`}
      control={<Segmented label={label} value={theme} onChange={setTheme} options={THEMES.map((option) => ({ value: option, label: labels.optionLabel(def, option) }))} />}
    />
  );
}

function DefRow({ def, showPath }: { def: Def; showPath: boolean }) {
  const { t } = useTranslation();
  const { meta, workspace } = useApp();
  const labels = useLabels();
  const label = labels.label(def);
  const { field, set, row } = useSetting(def.path, label, (value) => labels.valueText(def, value));
  const controlId = `setting-${def.id}`;
  const blockedKeys = workspace.slots
    .filter(isReady)
    .filter((slot) => supports(slot, def.path[0]))
    .map((slot) => def.blockedBy?.(slot.settings) ?? null);
  const blockedKey = blockedKeys.length > 0 && blockedKeys.every(Boolean) ? blockedKeys[0] : null;
  const disabled = field.values.length === 0 || blockedKey !== null;

  let control;
  switch (def.control.kind) {
    case "switch":
      control = <Switch id={controlId} checked={field.value === true} mixed={field.mixed} disabled={disabled} label={label} onChange={set} />;
      break;
    case "select":
      control = <PopUpButton id={controlId} label={label} value={field.mixed ? null : String(field.value)} placeholder={t("dash.settings.mixed")} disabled={disabled} onChange={set} options={def.control.options.map((option) => ({ value: option, label: labels.optionLabel(def, option) }))} />;
      break;
    case "language":
      control = <PopUpButton id={controlId} label={label} value={field.mixed ? null : String(field.value)} placeholder={t("dash.settings.mixed")} disabled={disabled} onChange={set} options={meta.languages.map(({ code, name }) => ({ value: code, label: name, lang: code }))} />;
      break;
    case "segmented":
      control = <Segmented label={label} value={field.mixed ? null : String(field.value)} disabled={disabled} onChange={set} options={def.control.options.map((option) => ({ value: option, label: labels.optionLabel(def, option) }))} />;
      break;
    case "number":
      control = <NumberField id={controlId} value={field.mixed ? null : Number(field.value)} min={def.control.min} max={def.control.max} suffix={def.control.suffix} disabled={disabled} onCommit={set} />;
      break;
    case "lines":
      control = <LinesField id={controlId} value={field.mixed ? null : (field.value as string[])} maxLines={def.control.maxLines} maxLength={def.control.maxLength} disabled={disabled} onCommit={set} placeholder={t("dash.settings.field.ignoreModels.placeholder")} />;
      break;
    case "causes":
      control = <CauseChecklist path={def.path} label={label} values={field.values} disabled={disabled} />;
      break;
    case "url":
      control = <TextField id={controlId} value={field.mixed ? null : String(field.value)} disabled={disabled} onCommit={set} validate={(text) => (webAddress(text) ? null : t("dash.field.url"))} />;
      break;
  }

  return (
    <SettingRow
      {...row}
      description={<Description def={def} showPath={showPath} />}
      disabled={disabled}
      warnings={blockedKey ? [...row.warnings, t(`dash.settings.blocked.${blockedKey}`)] : row.warnings}
      control={control}
      controlId={controlId}
      stacked={def.control.kind === "lines" || def.control.kind === "url" || def.control.kind === "causes"}
      inline={def.control.kind === "switch"}
      rowClick={def.control.kind === "switch" && !disabled ? () => set(field.mixed || !field.value) : undefined}
    />
  );
}

function SettingDefRow({ def, showPath = false }: { def: Def; showPath?: boolean }) {
  return def.control.kind === "theme" ? <ThemeRow def={def} showPath={showPath} /> : <DefRow def={def} showPath={showPath} />;
}

function ChatPreview({ settings }: { settings: Settings }) {
  const { t } = useTranslation();
  const lines = previewLines(settings.format, settings.language);
  const shown = settings.enabled ? { breaks: [lines.broke], all: [lines.kept, lines.low, lines.broke], off: [] as string[] }[settings.responseLines] : [];
  if (settings.enabled && settings.turnSummary === "every") shown.push(lines.running);
  if (settings.enabled && settings.turnSummary !== "off") shown.push(lines.turn);
  return (
    <Card aria-labelledby="chat-preview-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 pt-3">
        <h3 id="chat-preview-title" className="text-caption font-medium text-muted-foreground">
          {t("dash.settings.preview.title")}
        </h3>
        <span className="text-caption text-muted-foreground">{t("dash.settings.preview.note")}</span>
      </div>
      <div aria-live="polite" className="min-h-[calc(5lh+1.5rem)] overflow-x-auto p-3 font-mono text-caption whitespace-pre select-text">
        {shown.length ? shown.join("\n") : <span className="font-sans whitespace-normal text-muted-foreground">{t("dash.settings.preview.empty")}</span>}
      </div>
      <div className="px-3 pb-3 empty:hidden">
        <PreviewCaption />
      </div>
    </Card>
  );
}

type Status = { version: string; root: string; settings: string; t3: { instances: { name: string; enabled: boolean; wrapped: boolean; binaryPath: string }[] | null } };

function InstallStatus() {
  const { t } = useTranslation();
  const { workspace } = useApp();
  return (
    <RowGroup title={t("dash.status.title")}>
      {workspace.slots.map((slot) => (
        <DeviceStatus key={slot.id} id={slot.id} name={slot.name} />
      ))}
    </RowGroup>
  );
}

function DeviceStatus({ id, name }: { id: string; name: string }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<{ state: "loading" } | { state: "error"; error: string; outdated: boolean } | { state: "ready"; data: Status }>({ state: "loading" });
  useEffect(() => {
    let current = true;
    api
      .get<Status>(id === "self" ? "api/status" : `api/fleet/peers/${encodeURIComponent(id)}/status`)
      .then((data) => current && setStatus({ state: "ready", data }))
      .catch((failure) => current && setStatus({ state: "error", error: errorText(failure), outdated: failure instanceof RequestError && failure.body.code === "fleet.error.noStatus" }));
    return () => {
      current = false;
    };
  }, [id]);
  const line = (ok: boolean, label: string, path: string) => (
    <li key={label} className="flex min-w-0 items-start gap-2 text-body">
      {ok ? <Check aria-label={t("dash.common.yes")} className="mt-0.5 size-4 shrink-0 text-live" /> : <X aria-label={t("dash.common.no")} className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
      <span className="shrink-0">{label}</span>
      <code className="min-w-0 font-mono text-caption text-muted-foreground wrap-anywhere">{path}</code>
    </li>
  );
  return (
    <div aria-busy={status.state === "loading" || undefined} className="flex flex-col gap-2 p-3">
      <h4 className="text-body font-medium wrap-anywhere select-text">{name}</h4>
      {status.state === "loading" && <Spinner />}
      {status.state === "error" &&
        (status.outdated ? <p className="text-body text-muted-foreground select-text">{status.error}</p> : <p className="text-body text-destructive select-text">{t("dash.status.failed", { error: status.error })}</p>)}
      {status.state === "ready" && (
        <ul className="flex flex-col gap-1.5 select-text">
          {line(true, t("dash.status.plugin", { version: status.data.version }), status.data.root)}
          {status.data.t3.instances?.map((instance) => line(instance.wrapped, t(instance.enabled ? "cli.t3.instance" : "cli.t3.instanceOff", { name: instance.name }), instance.binaryPath))}
          {status.data.t3.instances === null && <li className="text-caption text-muted-foreground">{t("dash.status.t3Missing")}</li>}
        </ul>
      )}
      {status.state === "ready" && <p className="text-caption text-muted-foreground wrap-anywhere select-text">{t("dash.settings.file", { path: status.data.settings })}</p>}
    </div>
  );
}

function matches(def: Def, query: string, t: (key: string) => string) {
  const haystack = [t(`dash.settings.field.${def.id}.label`), t(`dash.settings.field.${def.id}.help`), t(`dash.settings.field.${def.id}.keywords`), t(`dash.settings.category.${def.category}`)].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

function SearchField({ query, device }: { query: string; device: string | null }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  return (
    <div className="relative">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={ref}
        type="search"
        enterKeyHint="search"
        value={query}
        aria-label={t("dash.settings.search")}
        aria-keyshortcuts="/"
        placeholder={t("dash.settings.searchPlaceholder")}
        onChange={(event) => navigate(href(["settings"], { device, q: event.target.value }), { replace: true })}
        className={cn(FIELD, "w-full pr-9 pl-8")}
      />
      <kbd aria-hidden className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border bg-muted px-1.5 font-mono text-micro text-muted-foreground pointer-coarse:hidden">
        /
      </kbd>
    </div>
  );
}

function CategoryList({ device, changedIn }: { device: string | null; changedIn: (category: Category) => number }) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t("dash.settings.categories")}>
      <ul className="flex flex-col gap-0.5 rounded-xl border bg-card p-1 shadow-card dark:shadow-none">
        {CATEGORIES.map((category) => {
          const count = changedIn(category);
          return (
            <li key={category}>
              <a
                href={href(["settings", category], { device })}
                className="flex min-h-8 cursor-default items-center gap-2 rounded-md px-2.5 py-1 text-body outline-hidden transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 any-pointer-coarse:min-h-11"
              >
                <span className="min-w-0 flex-1">{t(`dash.settings.category.${category}`)}</span>
                {count > 0 && <span className="text-caption text-muted-foreground">{t("dash.settings.changedCount", { count })}</span>}
                <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function BackLink({ device }: { device: string | null }) {
  const { t } = useTranslation();
  return (
    <a href={href(["settings"], { device })} className="relative touch-hit -ml-1 inline-flex h-7 cursor-default items-center gap-1 rounded-md px-1 text-body text-muted-foreground outline-hidden hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 md:hidden">
      <ChevronLeft aria-hidden className="size-4" />
      {t("dash.settings.allCategories")}
    </a>
  );
}

function SettingsBody({ route, device }: { route: Route; device: string | null }) {
  const { t } = useTranslation();
  const { workspace } = useApp();
  const isModified = useIsModified();
  if (!workspace.primary) return null;
  const selfInScope = workspace.slots.some((slot) => slot.self);
  const query = route.params.get("q")?.trim() ?? "";
  const segment = route.path[1];
  const view: Category | "changed" = segment === "changed" ? "changed" : CATEGORIES.includes(segment as Category) ? (segment as Category) : "notices";
  const atRoot = segment === undefined && query === "";
  const changed = DEFS.filter(isModified);
  const changedIn = (category: Category) => changed.filter((def) => def.category === category).length;

  let column;
  if (query) {
    const found = DEFS.filter((def) => matches(def, query, t));
    column = found.length ? (
      <RowGroup title={t("dash.settings.results", { count: found.length })}>
        {found.map((def) => (
          <SettingDefRow key={def.id} def={def} showPath />
        ))}
      </RowGroup>
    ) : (
      <p className="rounded-xl border bg-card p-4 text-body text-muted-foreground">{t("dash.settings.noResults", { query })}</p>
    );
  } else if (view === "changed") {
    column = (
      <div className="flex flex-col gap-8">
        <h2 className="text-title font-semibold">{t("dash.settings.changedTitle")}</h2>
        {changed.length === 0 && <p className="rounded-xl border bg-card p-4 text-body text-muted-foreground">{t("dash.settings.changedEmpty")}</p>}
        {CATEGORIES.filter((category) => changedIn(category) > 0).map((category) => (
          <RowGroup key={category} title={t(`dash.settings.category.${category}`)}>
            {changed
              .filter((def) => def.category === category)
              .map((def) => (
                <SettingDefRow key={def.id} def={def} />
              ))}
          </RowGroup>
        ))}
      </div>
    );
  } else {
    column = (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-title font-semibold">{t(`dash.settings.category.${view}`)}</h2>
          <a href={href(["settings", "changed"], { device })} className="text-body text-primary underline-offset-2 outline-hidden hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
            {t("dash.settings.showChanged")}
          </a>
        </div>
        {PREVIEW_CATEGORIES.includes(view) && <ChatPreview settings={workspace.primary.settings} />}
        {view === "gateway" && (selfInScope ? <ZgapPanel /> : <Notice>{t("dash.zgap.peer")}</Notice>)}
        <RowGroup>
          {DEFS.filter((def) => def.category === view).map((def) => (
            <SettingDefRow key={def.id} def={def} />
          ))}
        </RowGroup>
        {view === "dashboard" && <InstallStatus />}
      </div>
    );
  }

  return (
    <>
      {atRoot && (
        <div className="md:hidden">
          <CategoryList device={device} changedIn={changedIn} />
        </div>
      )}
      <div className={cn("@container flex min-w-0 flex-col gap-3", atRoot && "max-md:hidden")}>
        {!atRoot && <BackLink device={device} />}
        {column}
      </div>
    </>
  );
}

export function SettingsScreen({ route, device }: { route: Route; device: string | null }) {
  const { t } = useTranslation();
  return (
    <div className="pb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-title font-semibold">{t("dash.settings.title")}</h1>
        <ScopePicker device={device} />
      </div>
      <div className="mb-4">
        <SearchField query={route.params.get("q") ?? ""} device={device} />
      </div>
      <WorkspaceGate>
        <SettingsBody route={route} device={device} />
      </WorkspaceGate>
    </div>
  );
}
