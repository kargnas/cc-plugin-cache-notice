import type { TFunction } from "i18next";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { translator } from "../../../src/i18n.mjs";
import { renderChips } from "../../../src/lines.mjs";
import { pushContent } from "../../../src/push-content.mjs";
import { SAMPLE_BROKE } from "../../../src/server/samples.mjs";
import { unknownPlaceholders } from "../../../src/template.mjs";
import { api, errorText, type Settings } from "../api";
import { TextField } from "../components/fields";
import { Badge, Button, Card, cn, FIELD, Notice, PopUpButton, Segmented, useToast } from "../components/ui";
import { DeviceSwitcher, RowGroup, SaveBar, SettingRow, WorkspaceGate } from "../components/workspace-ui";
import { changedPatch, readPath, writePath } from "../settings-draft";
import { useApp, useSelfName, useTargetName } from "../state";

const TOPIC = /^[A-Za-z0-9_-]{1,64}$/;
const TAG = /^[^,\s]{1,64}$/;
const TITLE_MAX = 250;
const BODY_MAX = 2_000;
const PUSH_KEYS = ["pushNotification", "ntfyServer", "ntfyTopic", "pushFormat"] as const;
const PRIORITIES = [1, 2, 3, 4, 5];

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function useRowState(path: string[]) {
  const { meta, workspace } = useApp();
  if (workspace.state.status !== "ready") throw new Error("workspace not ready");
  const { draft, saved } = workspace.state;
  const value = readPath(draft, path);
  return {
    value,
    modified: !same(value, readPath(meta.defaults, path)),
    unsaved: !same(value, readPath(saved, path)),
    set: (next: unknown) => workspace.setDraft((current) => writePath(current, path, next)),
    reset: () => workspace.setDraft((current) => writePath(current, path, readPath(meta.defaults, path))),
  };
}

function templateError(text: string, max: number, required: boolean, t: TFunction) {
  if (required && text.trim() === "") return t("dash.push.error.required");
  if (text.length > max) return t("dash.push.error.length", { max });
  const [unknown] = unknownPlaceholders(text);
  return unknown ? t("dash.push.error.placeholder", { name: `{${unknown}}` }) : null;
}

function DeliveryRows() {
  const { t } = useTranslation();
  const { workspace } = useApp();
  const push = useRowState(["pushNotification"]);
  const server = useRowState(["ntfyServer"]);
  const topic = useRowState(["ntfyTopic"]);
  const draft = (workspace.state as { draft: Settings }).draft;
  const missingTopic = draft.ntfyTopic === "" && draft.pushNotification !== "off";

  useEffect(() => {
    workspace.setInvalid("pushTopic", missingTopic);
  }, [missingTopic]);

  const subscribeUrl = `${draft.ntfyServer}/${draft.ntfyTopic}`;
  return (
    <RowGroup title={t("dash.push.delivery")}>
      <SettingRow
        label={t("dash.push.field.pushNotification.label")}
        description={draft.ntfyTopic ? t("dash.push.field.pushNotification.help", { url: subscribeUrl }) : t("dash.push.field.pushNotification.helpNoTopic")}
        defaultText={t("dash.push.field.pushNotification.option.off")}
        modified={push.modified}
        unsaved={push.unsaved}
        onReset={push.reset}
        resetLabel={t("dash.settings.reset", { label: t("dash.push.field.pushNotification.label"), value: t("dash.push.field.pushNotification.option.off") })}
        blocked={missingTopic ? t("dash.push.needsTopic") : null}
        controlId="push-mode"
        control={
          <PopUpButton
            id="push-mode"
            label={t("dash.push.field.pushNotification.label")}
            value={draft.pushNotification}
            disabled={draft.ntfyTopic === "" && draft.pushNotification === "off"}
            onChange={push.set}
            options={["off", "final", "all"].map((option) => ({ value: option, label: t(`dash.push.field.pushNotification.option.${option}`) }))}
          />
        }
      />
      <SettingRow
        label={t("dash.push.field.ntfyServer.label")}
        description={t("dash.push.field.ntfyServer.help")}
        defaultText="https://ntfy.sh"
        modified={server.modified}
        unsaved={server.unsaved}
        onReset={server.reset}
        resetLabel={t("dash.settings.reset", { label: t("dash.push.field.ntfyServer.label"), value: "https://ntfy.sh" })}
        controlId="ntfy-server"
        stacked
        control={
          <TextField
            id="ntfy-server"
            value={String(server.value)}
            onCommit={server.set}
            onValidity={(invalid) => workspace.setInvalid("ntfyServer", invalid)}
            validate={(text) => (/^https?:\/\/[^\s/?#]+[^\s?#]*$/i.test(text) ? null : t("dash.push.error.server"))}
          />
        }
      />
      <SettingRow
        label={t("dash.push.field.ntfyTopic.label")}
        description={t("dash.push.field.ntfyTopic.help")}
        defaultText={t("dash.common.none")}
        modified={topic.modified}
        unsaved={topic.unsaved}
        onReset={topic.reset}
        resetLabel={t("dash.settings.reset", { label: t("dash.push.field.ntfyTopic.label"), value: t("dash.common.none") })}
        controlId="ntfy-topic"
        stacked
        control={
          <TextField
            id="ntfy-topic"
            value={String(topic.value)}
            placeholder={t("dash.push.field.ntfyTopic.placeholder")}
            onCommit={topic.set}
            onValidity={(invalid) => workspace.setInvalid("ntfyTopic", invalid)}
            validate={(text) => (text === "" || TOPIC.test(text) ? null : t("dash.push.error.topic"))}
          />
        }
      />
      <TokenRow />
    </RowGroup>
  );
}

function TokenRow() {
  const { t } = useTranslation();
  const { workspace } = useApp();
  const notify = useToast();
  const targetName = useTargetName();
  const [token, setToken] = useState("");
  const [pending, setPending] = useState<"save" | "clear" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ready = workspace.state as { ntfyTokenSet: boolean; saved: Settings };
  const local = workspace.target.self;

  const send = async (value: string | null) => {
    setPending(value === null ? "clear" : "save");
    setError(null);
    try {
      const { ntfyTokenSet } = await api.put<{ ntfyTokenSet: boolean }>("api/ntfy-token", { token: value });
      workspace.syncSaved(ready.saved, { ntfyTokenSet });
      setToken("");
      notify(t(value === null ? "dash.push.token.cleared" : "dash.push.token.saved"));
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setPending(null);
    }
  };

  return (
    <SettingRow
      label={t("dash.push.token.label")}
      description={local ? t("dash.push.token.help") : t("dash.push.token.peer", { name: targetName ?? t("dash.device.unknown") })}
      extraBadge={<Badge tone={ready.ntfyTokenSet ? "primary" : "neutral"}>{t(ready.ntfyTokenSet ? "dash.push.token.set" : "dash.push.token.notSet")}</Badge>}
      controlId="ntfy-token"
      stacked
      control={
        local ? (
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="ntfy-token"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={token}
                placeholder="tk_…"
                onChange={(event) => setToken(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && token.trim() && send(token.trim())}
                className={cn(FIELD, "min-w-0 flex-1 basis-48 font-mono")}
              />
              <Button variant="outline" loading={pending === "save"} disabled={!token.trim() || pending !== null} onClick={() => send(token.trim())}>
                {t("dash.push.token.save")}
              </Button>
              <Button variant="outline" loading={pending === "clear"} disabled={!ready.ntfyTokenSet || pending !== null} onClick={() => send(null)}>
                {t("dash.push.token.clear")}
              </Button>
            </div>
            {error && (
              <p role="alert" className="text-caption text-destructive">
                {error}
              </p>
            )}
          </div>
        ) : null
      }
    />
  );
}

function ChipsEditor({ draft }: { draft: Settings }) {
  const { t } = useTranslation();
  const { meta, workspace } = useApp();
  const dragged = useRef<{ id: string; before: string[]; dropped: boolean } | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const chips = draft.pushFormat.chips;
  const order = [...chips, ...meta.chips.filter((id) => !chips.includes(id))];
  const host = useSampleHost();
  const context = { project: translator(draft.language)("push.testProject"), host };
  const setChips = (next: string[]) => workspace.setDraft((current) => writePath(current, ["pushFormat", "chips"], next));
  const place = (id: string, index: number) => {
    const focused = document.activeElement;
    setChips(chips.filter((chip) => chip !== id).toSpliced(index, 0, id));
    if (focused instanceof HTMLElement) requestAnimationFrame(() => focused.focus({ preventScroll: true }));
  };
  const empty = chips.length === 0;

  useEffect(() => {
    workspace.setInvalid("pushChips", empty);
  }, [empty]);

  return (
    <div className="flex flex-col gap-2 px-3 pb-3">
      <ul className="divide-y rounded-lg border">
        {order.map((id) => {
          const index = chips.indexOf(id);
          const included = index !== -1;
          const sample = renderChips([id], SAMPLE_BROKE, context, draft) || "—";
          return (
            <li
              key={id}
              onDragOver={(event) => {
                const drag = dragged.current;
                if (!drag || !included) return;
                event.preventDefault();
                if (drag.id !== id) place(drag.id, index);
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragged.current) dragged.current.dropped = true;
              }}
              onKeyDown={(event) => {
                const step = event.altKey && included ? { ArrowUp: -1, ArrowDown: 1 }[event.key] : undefined;
                if (!step || chips[index + step] === undefined) return;
                event.preventDefault();
                place(id, index + step);
              }}
              className={cn("flex min-w-0 items-center gap-1.5 py-1.5 pr-2.5 pl-1", dragging === id && "opacity-50")}
            >
              <span
                aria-hidden
                draggable={included}
                onDragStart={(event) => {
                  const row = event.currentTarget.parentElement as HTMLElement;
                  const box = row.getBoundingClientRect();
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", t(`dash.push.chip.${id}`));
                  event.dataTransfer.setDragImage(row, event.clientX - box.left, event.clientY - box.top);
                  dragged.current = { id, before: chips, dropped: false };
                  setDragging(id);
                }}
                onDragEnd={() => {
                  if (dragged.current && !dragged.current.dropped) setChips(dragged.current.before);
                  dragged.current = null;
                  setDragging(null);
                }}
                className={cn("grid size-6 shrink-0 place-items-center text-muted-foreground", included ? "cursor-grab active:cursor-grabbing" : "invisible")}
              >
                <GripVertical className="size-4" />
              </span>
              <label className="flex min-w-0 flex-1 items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  checked={included}
                  aria-keyshortcuts={included ? "Alt+ArrowUp Alt+ArrowDown" : undefined}
                  onChange={(event) => setChips(event.target.checked ? [...chips, id] : chips.filter((chip) => chip !== id))}
                  className="size-4 shrink-0 accent-primary"
                />
                <span className={cn("shrink-0 text-body", !included && "text-muted-foreground")}>{t(`dash.push.chip.${id}`)}</span>
                <span className="min-w-0 truncate font-mono text-caption text-muted-foreground">{sample}</span>
              </label>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon" aria-label={t("dash.push.moveUp", { name: t(`dash.push.chip.${id}`) })} disabled={!included || index === 0} onClick={() => place(id, index - 1)}>
                  <ArrowUp aria-hidden />
                </Button>
                <Button variant="ghost" size="icon" aria-label={t("dash.push.moveDown", { name: t(`dash.push.chip.${id}`) })} disabled={!included || index === chips.length - 1} onClick={() => place(id, index + 1)}>
                  <ArrowDown aria-hidden />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {empty && (
        <p role="alert" className="text-caption text-destructive">
          {t("dash.push.error.noChips")}
        </p>
      )}
    </div>
  );
}

function useSampleHost() {
  const selfName = useSelfName();
  const targetName = useTargetName();
  return (targetName ?? selfName ?? "laptop").split(".")[0];
}

function FormatRows({ draft }: { draft: Settings }) {
  const { t } = useTranslation();
  const { meta, workspace } = useApp();
  const mode = useRowState(["pushFormat", "mode"]);
  const title = useRowState(["pushFormat", "title"]);
  const body = useRowState(["pushFormat", "body"]);
  const tags = useRowState(["pushFormat", "tags"]);
  const priority = useRowState(["pushFormat", "priority"]);
  const lastField = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const titleId = useId();
  const bodyId = useId();
  const titleError = templateError(draft.pushFormat.title, TITLE_MAX, false, t);
  const bodyError = draft.pushFormat.mode === "template" ? templateError(draft.pushFormat.body, BODY_MAX, true, t) : null;
  const defaultTitle = translator(draft.language)("push.defaultTitle");

  useEffect(() => {
    workspace.setInvalid("pushTitle", titleError !== null);
    workspace.setInvalid("pushBody", bodyError !== null);
  }, [titleError, bodyError]);

  const insert = (name: string) => {
    const field = lastField.current ?? (document.getElementById(draft.pushFormat.mode === "template" ? bodyId : titleId) as HTMLInputElement | null);
    if (!field) return;
    const isBody = field.id === bodyId;
    const current = isBody ? draft.pushFormat.body : draft.pushFormat.title;
    const start = field.selectionStart ?? current.length;
    const end = field.selectionEnd ?? current.length;
    const token = `{${name}}`;
    (isBody ? body : title).set(current.slice(0, start) + token + current.slice(end));
    requestAnimationFrame(() => {
      field.focus({ preventScroll: true });
      field.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const placeholderList = (
    <div className="flex flex-col gap-1.5">
      <span className="text-caption text-muted-foreground">{t("dash.push.placeholders")}</span>
      <div className="flex flex-wrap gap-1.5">
        {meta.placeholders.map((name) => (
          <button
            key={name}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => insert(name)}
            title={t(`dash.push.placeholder.${name}`)}
            className="relative touch-hit h-6 rounded-md border bg-muted px-1.5 font-mono text-micro text-foreground outline-hidden transition hover:bg-foreground/7 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-safe:active:scale-[0.917] any-pointer-coarse:h-8 any-pointer-coarse:px-2"
          >
            {`{${name}}`}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <RowGroup title={t("dash.push.message")}>
      <SettingRow
        label={t("dash.push.field.mode.label")}
        description={t("dash.push.field.mode.help")}
        defaultText={t("dash.push.field.mode.option.chips")}
        modified={mode.modified}
        unsaved={mode.unsaved}
        onReset={mode.reset}
        resetLabel={t("dash.settings.reset", { label: t("dash.push.field.mode.label"), value: t("dash.push.field.mode.option.chips") })}
        control={<Segmented label={t("dash.push.field.mode.label")} value={draft.pushFormat.mode} onChange={mode.set} options={["chips", "template"].map((option) => ({ value: option, label: t(`dash.push.field.mode.option.${option}`) }))} />}
      />
      {draft.pushFormat.mode === "chips" ? (
        <div>
          <p className="px-3 pt-3 pb-2 text-caption text-muted-foreground">{t("dash.push.chipsHelp")}</p>
          <ChipsEditor draft={draft} />
        </div>
      ) : (
        <SettingRow
          label={t("dash.push.field.body.label")}
          description={t("dash.push.field.body.help")}
          defaultText="{line}"
          modified={body.modified}
          unsaved={body.unsaved}
          onReset={body.reset}
          resetLabel={t("dash.settings.reset", { label: t("dash.push.field.body.label"), value: "{line}" })}
          controlId={bodyId}
          stacked
          control={
            <div className="flex flex-col gap-2">
              <textarea
                id={bodyId}
                rows={3}
                value={draft.pushFormat.body}
                spellCheck={false}
                aria-invalid={bodyError ? true : undefined}
                aria-describedby={bodyError ? `${bodyId}-error` : undefined}
                onFocus={(event) => (lastField.current = event.currentTarget)}
                onChange={(event) => body.set(event.target.value)}
                className={cn(FIELD, "h-auto max-h-48 min-h-20 w-full py-1.5 font-mono any-pointer-coarse:h-auto")}
              />
              {bodyError && (
                <p id={`${bodyId}-error`} role="alert" className="text-caption text-destructive">
                  {bodyError}
                </p>
              )}
              {placeholderList}
            </div>
          }
        />
      )}
      <SettingRow
        label={t("dash.push.field.title.label")}
        description={t("dash.push.field.title.help")}
        defaultText={defaultTitle}
        modified={title.modified}
        unsaved={title.unsaved}
        onReset={title.reset}
        resetLabel={t("dash.settings.reset", { label: t("dash.push.field.title.label"), value: defaultTitle })}
        controlId={titleId}
        stacked
        control={
          <div className="flex flex-col gap-2">
            <input
              id={titleId}
              type="text"
              value={draft.pushFormat.title}
              placeholder={defaultTitle}
              spellCheck={false}
              aria-invalid={titleError ? true : undefined}
              aria-describedby={titleError ? `${titleId}-error` : undefined}
              onFocus={(event) => (lastField.current = event.currentTarget)}
              onChange={(event) => title.set(event.target.value)}
              className={cn(FIELD, "w-full font-mono")}
            />
            {titleError && (
              <p id={`${titleId}-error`} role="alert" className="text-caption text-destructive">
                {titleError}
              </p>
            )}
            {draft.pushFormat.mode === "chips" && placeholderList}
          </div>
        }
      />
      <SettingRow
        label={t("dash.push.field.tags.label")}
        description={t("dash.push.field.tags.help")}
        defaultText="warning"
        modified={tags.modified}
        unsaved={tags.unsaved}
        onReset={tags.reset}
        resetLabel={t("dash.settings.reset", { label: t("dash.push.field.tags.label"), value: "warning" })}
        controlId="push-tags"
        stacked
        control={
          <TextField
            id="push-tags"
            value={draft.pushFormat.tags.join(", ")}
            placeholder="warning, robot"
            onValidity={(invalid) => workspace.setInvalid("pushTags", invalid)}
            validate={(text) => {
              const list = text.split(/[\s,]+/).filter(Boolean);
              return list.length <= 10 && list.every((tag) => TAG.test(tag)) ? null : t("dash.push.error.tags");
            }}
            onCommit={(text) => tags.set(text.split(/[\s,]+/).filter(Boolean))}
          />
        }
      />
      <SettingRow
        label={t("dash.push.field.priority.label")}
        description={t("dash.push.field.priority.help")}
        defaultText={t("dash.push.priority.3")}
        modified={priority.modified}
        unsaved={priority.unsaved}
        onReset={priority.reset}
        resetLabel={t("dash.settings.reset", { label: t("dash.push.field.priority.label"), value: t("dash.push.priority.3") })}
        controlId="push-priority"
        control={
          <PopUpButton
            id="push-priority"
            label={t("dash.push.field.priority.label")}
            value={String(draft.pushFormat.priority)}
            onChange={(level) => priority.set(Number(level))}
            options={PRIORITIES.map((level) => ({ value: String(level), label: `${level} · ${t(`dash.push.priority.${level}`)}` }))}
          />
        }
      />
    </RowGroup>
  );
}

function PreviewCard({ draft }: { draft: Settings }) {
  const { t } = useTranslation();
  const { meta, workspace } = useApp();
  const notify = useToast();
  const host = useSampleHost();
  const targetName = useTargetName();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const content = pushContent(SAMPLE_BROKE, { project: translator(draft.language)("push.testProject"), host }, draft);
  const ready = workspace.state as { saved: Settings };
  const unsavedPush = PUSH_KEYS.some((key) => key in changedPatch(ready.saved, draft));
  const language = meta.languages.find(({ code }) => code === draft.language)?.name ?? draft.language;
  const blocked = !workspace.target.self
    ? t("dash.push.test.peer", { name: targetName ?? t("dash.device.unknown") })
    : unsavedPush
      ? t("dash.push.test.unsaved")
      : ready.saved.ntfyTopic === ""
        ? t("dash.push.test.noTopic")
        : null;

  const test = async () => {
    setSending(true);
    setError(null);
    try {
      const { url } = await api.post<{ url: string }>("api/test-push");
      notify(t("dash.push.test.sent", { url }));
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setSending(false);
    }
  };

  return (
    <Card aria-labelledby="push-preview-title" className="p-3">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="push-preview-title" className="text-caption font-medium text-muted-foreground">
          {t("dash.push.preview.title")}
        </h2>
        <span className="text-caption text-muted-foreground">{t("dash.push.preview.note", { language })}</span>
      </div>
      <div aria-live="polite" className="rounded-lg border bg-background p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 text-body font-semibold wrap-anywhere">{content.title}</p>
          <span className="shrink-0 text-micro text-muted-foreground">{t("dash.push.preview.now")}</span>
        </div>
        <p className="mt-1 text-body whitespace-pre-wrap wrap-anywhere">{content.message}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {content.tags.map((tag: string) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
          <Badge tone={content.priority >= 4 ? "warning" : "neutral"}>{t("dash.push.preview.priority", { level: content.priority, name: t(`dash.push.priority.${content.priority}`) })}</Badge>
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        <Button variant="secondary" loading={sending} disabled={blocked !== null} onClick={test} className="self-start">
          {t("dash.push.test.button")}
        </Button>
        {blocked && <p className="text-caption text-muted-foreground">{blocked}</p>}
        {error && <Notice tone="critical">{error}</Notice>}
      </div>
    </Card>
  );
}

function PushBody() {
  const { workspace } = useApp();
  if (workspace.state.status !== "ready") return null;
  const { draft } = workspace.state;
  return (
    <div className="@container">
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_20rem] @3xl:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          <DeliveryRows />
          <FormatRows draft={draft} />
        </div>
        <div className="@3xl:sticky @3xl:top-4">
          <PreviewCard draft={draft} />
        </div>
      </div>
    </div>
  );
}

export function PushFormat({ device }: { device: string | null }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-title font-semibold">{t("dash.push.title")}</h1>
        <DeviceSwitcher device={device} />
      </div>
      <div className="flex-1">
        <WorkspaceGate>
          <PushBody />
        </WorkspaceGate>
      </div>
      <SaveBar />
    </div>
  );
}
