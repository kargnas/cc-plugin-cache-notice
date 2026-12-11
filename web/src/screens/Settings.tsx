import { Check, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { previewLines } from "../../../src/server/samples.mjs";
import { api, errorText, type Settings } from "../api";
import { LinesField, NumberField, TextField } from "../components/fields";
import { Badge, Card, cn, FIELD, Notice, Segmented, Spinner } from "../components/ui";
import { DeviceSwitcher, RowGroup, SaveBar, SettingRow, WorkspaceGate } from "../components/workspace-ui";
import { href, navigate, type Route } from "../router";
import { readPath, writePath } from "../settings-draft";
import { useApp } from "../state";
import { THEMES, useTheme } from "../theme";
import { CATEGORIES, DEFS, type Category, type Def } from "./settings-defs";
import { ZgapPanel } from "./ZgapPanel";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const PREVIEW_CATEGORIES: Category[] = ["notices", "appearance"];

function webAddress(text: string) {
  try {
    return ["http:", "https:"].includes(new URL(text).protocol);
  } catch {
    return false;
  }
}

function useDefState() {
  const { meta, workspace } = useApp();
  const [theme] = useTheme();
  if (workspace.state.status !== "ready") return null;
  const { saved, draft, keys } = workspace.state;
  return {
    draft,
    value: (def: Def) => (def.control.kind === "theme" ? theme : readPath(draft, def.path)),
    modified: (def: Def) => (def.control.kind === "theme" ? theme !== "system" : !same(readPath(draft, def.path), readPath(meta.defaults, def.path))),
    unsaved: (def: Def) => def.control.kind !== "theme" && !same(readPath(draft, def.path), readPath(saved, def.path)),
    supported: (def: Def) => def.control.kind === "theme" || keys === null || keys.includes(def.path[0]),
  };
}

function useLabels() {
  const { t } = useTranslation();
  const { meta } = useApp();
  const optionLabel = (def: Def, option: string) => t(`dash.settings.field.${def.id}.option.${option}`);
  const valueText = (def: Def, value: unknown): string => {
    switch (def.control.kind) {
      case "checkbox":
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
      case "theme":
        return t(`dash.settings.field.theme.option.${value}`);
      case "url":
        return String(value);
    }
  };
  const defaultValue = (def: Def) => (def.control.kind === "theme" ? "system" : readPath(meta.defaults, def.path));
  return { optionLabel, valueText, defaultValue, label: (def: Def) => t(`dash.settings.field.${def.id}.label`) };
}

function DefRow({ def, showPath = false }: { def: Def; showPath?: boolean }) {
  const { t } = useTranslation();
  const { workspace } = useApp();
  const [, setTheme] = useTheme();
  const state = useDefState();
  const labels = useLabels();
  const targetName = useTargetLabel();
  if (!state) return null;
  const controlId = `setting-${def.id}`;
  const value = state.value(def);
  const supported = state.supported(def);
  const blockedKey = supported ? (def.blockedBy?.(state.draft) ?? null) : null;
  const disabled = !supported || blockedKey !== null;
  const label = labels.label(def);
  const set = (next: unknown) => {
    if (def.control.kind === "theme") setTheme(next as (typeof THEMES)[number]);
    else workspace.setDraft((draft) => writePath(draft, def.path, next));
  };
  const reset = () => set(labels.defaultValue(def));
  const validity = (invalid: boolean) => workspace.setInvalid(def.id, invalid);
  const defaultText = labels.valueText(def, labels.defaultValue(def));
  const blocked = !supported ? t("dash.settings.unsupported", { name: targetName }) : blockedKey ? t(`dash.settings.blocked.${blockedKey}`) : null;
  const description = (
    <>
      {showPath && <span className="text-foreground">{t(`dash.settings.category.${def.category}`)} › </span>}
      {t(`dash.settings.field.${def.id}.help`)}
    </>
  );

  let control;
  switch (def.control.kind) {
    case "checkbox":
      control = <input id={controlId} type="checkbox" checked={Boolean(value)} disabled={disabled} onChange={(event) => set(event.target.checked)} onClick={(event) => event.stopPropagation()} className="size-4 accent-primary" />;
      break;
    case "select":
      control = (
        <select id={controlId} value={String(value)} disabled={disabled} onChange={(event) => set(event.target.value)} className={cn(FIELD, "max-w-full")}>
          {def.control.options.map((option) => (
            <option key={option} value={option}>
              {labels.optionLabel(def, option)}
            </option>
          ))}
        </select>
      );
      break;
    case "language":
      control = <LanguageSelect id={controlId} value={String(value)} disabled={disabled} onChange={set} />;
      break;
    case "segmented":
      control = <Segmented label={label} value={String(value)} disabled={disabled} onChange={set} options={def.control.options.map((option) => ({ value: option, label: labels.optionLabel(def, option) }))} />;
      break;
    case "theme":
      control = <Segmented label={label} value={String(value)} onChange={set} options={THEMES.map((option) => ({ value: option, label: labels.optionLabel(def, option) }))} />;
      break;
    case "number":
      control = <NumberField id={controlId} value={Number(value)} min={def.control.min} max={def.control.max} suffix={def.control.suffix} disabled={disabled} onCommit={set} onValidity={validity} />;
      break;
    case "lines":
      control = <LinesField id={controlId} value={value as string[]} maxLines={def.control.maxLines} maxLength={def.control.maxLength} disabled={disabled} onCommit={set} onValidity={validity} placeholder={t("dash.settings.field.ignoreModels.placeholder")} />;
      break;
    case "url":
      control = <TextField id={controlId} value={String(value)} disabled={disabled} onCommit={set} onValidity={validity} validate={(text) => (webAddress(text) ? null : t("dash.field.url"))} />;
      break;
  }

  return (
    <SettingRow
      label={label}
      description={description}
      defaultText={defaultText}
      modified={state.modified(def)}
      unsaved={state.unsaved(def)}
      onReset={disabled ? undefined : reset}
      resetLabel={t("dash.settings.reset", { label, value: defaultText })}
      extraBadge={def.control.kind === "theme" ? <Badge>{t("dash.settings.thisBrowser")}</Badge> : undefined}
      blocked={blocked}
      control={control}
      controlId={controlId}
      stacked={def.control.kind === "lines" || def.control.kind === "url"}
      inline={def.control.kind === "checkbox"}
      rowClick={def.control.kind === "checkbox" && !disabled ? () => set(!value) : undefined}
    />
  );
}

function LanguageSelect({ id, value, disabled, onChange }: { id: string; value: string; disabled: boolean; onChange: (value: string) => void }) {
  const { meta } = useApp();
  return (
    <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className={FIELD}>
      {meta.languages.map(({ code, name }) => (
        <option key={code} value={code} lang={code}>
          {name}
        </option>
      ))}
    </select>
  );
}

function useTargetLabel() {
  const { t } = useTranslation();
  const { fleet, workspace } = useApp();
  if (workspace.target.self) return t("dash.device.thisDevice");
  return fleet.fleet?.devices.find((entry) => entry.id === workspace.target.id)?.name ?? t("dash.device.unknown");
}

function ChatPreview({ draft }: { draft: Settings }) {
  const { t } = useTranslation();
  const lines = previewLines(draft.format, draft.language);
  const shown = draft.enabled ? { breaks: [lines.broke], all: [lines.kept, lines.low, lines.broke], off: [] as string[] }[draft.responseLines] : [];
  if (draft.enabled && draft.turnSummary === "every") shown.push(lines.running);
  if (draft.enabled && draft.turnSummary !== "off") shown.push(lines.turn);
  return (
    <Card aria-labelledby="chat-preview-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 pt-3">
        <h3 id="chat-preview-title" className="text-caption font-medium text-muted-foreground">
          {t("dash.settings.preview.title")}
        </h3>
        <span className="text-caption text-muted-foreground">{t("dash.settings.preview.note")}</span>
      </div>
      <div aria-live="polite" className="p-3 font-mono text-caption whitespace-pre-wrap wrap-anywhere">
        {shown.length ? shown.join("\n") : <span className="font-sans text-muted-foreground">{t("dash.settings.preview.empty")}</span>}
      </div>
    </Card>
  );
}

type Status = { version: string; root: string; t3: { instances: { name: string; enabled: boolean; wrapped: boolean; binaryPath: string }[] | null } };

function InstallStatus() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<{ state: "loading" } | { state: "error"; error: string } | { state: "ready"; data: Status }>({ state: "loading" });
  useEffect(() => {
    api
      .get<Status>("api/status")
      .then((data) => setStatus({ state: "ready", data }))
      .catch((failure) => setStatus({ state: "error", error: errorText(failure) }));
  }, []);
  const line = (ok: boolean, label: string, path: string) => (
    <li key={label} className="flex min-w-0 items-start gap-2 text-body">
      {ok ? <Check aria-label={t("dash.common.yes")} className="mt-0.5 size-4 shrink-0 text-live" /> : <X aria-label={t("dash.common.no")} className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
      <span className="shrink-0">{label}</span>
      <code className="min-w-0 font-mono text-caption text-muted-foreground wrap-anywhere">{path}</code>
    </li>
  );
  return (
    <RowGroup title={t("dash.status.title")}>
      <div aria-busy={status.state === "loading" || undefined} className="p-3">
        {status.state === "loading" && <Spinner />}
        {status.state === "error" && <p className="text-body text-destructive">{t("dash.status.failed", { error: status.error })}</p>}
        {status.state === "ready" && (
          <ul className="flex flex-col gap-1.5">
            {line(true, t("dash.status.plugin", { version: status.data.version }), status.data.root)}
            {status.data.t3.instances?.map((instance) => line(instance.wrapped, t(instance.enabled ? "cli.t3.instance" : "cli.t3.instanceOff", { name: instance.name }), instance.binaryPath))}
            {status.data.t3.instances === null && <li className="text-caption text-muted-foreground">{t("dash.status.t3Missing")}</li>}
          </ul>
        )}
      </div>
    </RowGroup>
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

function CategoryList({ active, atRoot, device, changedIn }: { active: Category | "changed" | null; atRoot: boolean; device: string | null; changedIn: (category: Category) => number }) {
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
                aria-current={active === category && !atRoot ? "page" : undefined}
                className={cn(
                  "flex min-h-8 items-center gap-2 rounded-md px-2.5 py-1 text-body outline-hidden transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 any-pointer-coarse:min-h-11",
                  active !== category ? "hover:bg-accent" : atRoot ? "hover:bg-accent @min-[600px]:bg-primary/10 @min-[600px]:font-medium @min-[600px]:dark:bg-primary/14" : "bg-primary/10 font-medium dark:bg-primary/14",
                )}
              >
                <span className="min-w-0 flex-1">{t(`dash.settings.category.${category}`)}</span>
                {count > 0 && <span className="text-caption text-muted-foreground">{t("dash.settings.changedCount", { count })}</span>}
                <ChevronRight aria-hidden className="size-4 text-muted-foreground @min-[600px]:hidden" />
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
    <a href={href(["settings"], { device })} className="relative touch-hit -ml-1 inline-flex h-7 items-center gap-1 rounded-md px-1 text-body text-muted-foreground outline-hidden hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 @min-[600px]:hidden">
      <ChevronLeft aria-hidden className="size-4" />
      {t("dash.settings.allCategories")}
    </a>
  );
}

function SettingsBody({ route, device }: { route: Route; device: string | null }) {
  const { t } = useTranslation();
  const { meta, workspace } = useApp();
  const state = useDefState();
  if (!state || workspace.state.status !== "ready") return null;
  const query = route.params.get("q")?.trim() ?? "";
  const segment = route.path[1];
  const view: Category | "changed" = segment === "changed" ? "changed" : CATEGORIES.includes(segment as Category) ? (segment as Category) : "notices";
  const atRoot = segment === undefined && query === "";
  const changed = DEFS.filter((def) => state.modified(def));
  const changedIn = (category: Category) => changed.filter((def) => def.category === category).length;

  let column;
  if (query) {
    const found = DEFS.filter((def) => matches(def, query, t));
    column = found.length ? (
      <RowGroup title={t("dash.settings.results", { count: found.length })}>
        {found.map((def) => (
          <DefRow key={def.id} def={def} showPath />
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
                <DefRow key={def.id} def={def} />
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
        {PREVIEW_CATEGORIES.includes(view) && <ChatPreview draft={workspace.state.draft} />}
        {view === "gateway" && (workspace.target.self ? <ZgapPanel /> : <Notice>{t("dash.zgap.peer")}</Notice>)}
        <RowGroup>
          {DEFS.filter((def) => def.category === view).map((def) => (
            <DefRow key={def.id} def={def} />
          ))}
        </RowGroup>
        {view === "dashboard" && workspace.target.self && <InstallStatus />}
        {view === "dashboard" && workspace.target.self && <p className="px-1 text-caption text-muted-foreground">{t("dash.settings.file", { path: meta.path })}</p>}
      </div>
    );
  }

  return (
    <div className="@container">
      <div className="grid gap-4 @min-[600px]:grid-cols-[14rem_minmax(0,1fr)] @min-[600px]:items-start">
        <div className={cn(!atRoot && "hidden @min-[600px]:block")}>
          <CategoryList active={query ? null : view} atRoot={atRoot} device={device} changedIn={changedIn} />
        </div>
        <div className={cn("flex min-w-0 flex-col gap-3", atRoot && "hidden @min-[600px]:flex")}>
          {!atRoot && <BackLink device={device} />}
          {column}
        </div>
      </div>
    </div>
  );
}

export function SettingsScreen({ route, device }: { route: Route; device: string | null }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-title font-semibold">{t("dash.settings.title")}</h1>
        <DeviceSwitcher device={device} />
      </div>
      <div className="mb-4">
        <SearchField query={route.params.get("q") ?? ""} device={device} />
      </div>
      <div className="flex-1">
        <WorkspaceGate>
          <SettingsBody route={route} device={device} />
        </WorkspaceGate>
      </div>
      <SaveBar />
    </div>
  );
}
