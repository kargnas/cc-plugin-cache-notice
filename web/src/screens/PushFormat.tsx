import type { TFunction } from "i18next";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { translator } from "../../../src/i18n.mjs";
import { renderChips } from "../../../src/lines.mjs";
import { pushContent } from "../../../src/push-content.mjs";
import { SAMPLE_BROKE } from "../../../src/server/samples.mjs";
import { unknownPlaceholders } from "../../../src/template.mjs";
import { api, errorText, type Settings } from "../api";
import { TextField, useCommittedText } from "../components/fields";
import { Badge, Button, Card, cn, FIELD, Notice, PopUpButton, Segmented, useToast } from "../components/ui";
import { PreviewCaption, RowGroup, ScopePicker, SettingRow, useListText, useSetting, WorkspaceGate } from "../components/workspace-ui";
import { isReady, useApp, useSelfName } from "../state";

const TOPIC = /^[A-Za-z0-9_-]{1,64}$/;
const TAG = /^[^,\s]{1,64}$/;
const TITLE_MAX = 250;
const BODY_MAX = 2_000;
const PRIORITIES = [1, 2, 3, 4, 5];
const PUSH_PATHS = [["pushNotification"], ["ntfyServer"], ["ntfyTopic"], ...["mode", "chips", "title", "body", "tags", "priority"].map((part) => ["pushFormat", part])];

function templateError(text: string, max: number, required: boolean, t: TFunction) {
  if (required && text.trim() === "") return t("dash.push.error.required");
  if (text.length > max) return t("dash.push.error.length", { max });
  const [unknown] = unknownPlaceholders(text);
  return unknown ? t("dash.push.error.placeholder", { name: `{${unknown}}` }) : null;
}


function DeliveryRows({ preview }: { preview: Settings }) {
  const { t } = useTranslation();
  const { workspace } = useApp();
  const push = useSetting(["pushNotification"], t("dash.push.field.pushNotification.label"), (value) => t(`dash.push.field.pushNotification.option.${value}`));
  const server = useSetting(["ntfyServer"], t("dash.push.field.ntfyServer.label"), String);
  const topic = useSetting(["ntfyTopic"], t("dash.push.field.ntfyTopic.label"), (value) => String(value) || t("dash.common.none"));
  const pushUnavailable = workspace.slots.filter(isReady).every((slot) => slot.settings.ntfyTopic === "" && slot.settings.pushNotification === "off");

  return (
    <RowGroup title={t("dash.push.delivery")}>
      <SettingRow
        {...push.row}
        description={preview.ntfyTopic ? t("dash.push.field.pushNotification.help", { url: `${preview.ntfyServer}/${preview.ntfyTopic}` }) : t("dash.push.field.pushNotification.helpNoTopic")}
        controlId="push-mode"
        control={
          <PopUpButton
            id="push-mode"
            label={t("dash.push.field.pushNotification.label")}
            value={push.field.mixed ? null : String(push.field.value)}
            placeholder={t("dash.settings.mixed")}
            disabled={pushUnavailable}
            onChange={push.set}
            options={["off", "final", "all"].map((option) => ({ value: option, label: t(`dash.push.field.pushNotification.option.${option}`) }))}
          />
        }
      />
      <SettingRow
        {...server.row}
        description={t("dash.push.field.ntfyServer.help")}
        controlId="ntfy-server"
        stacked
        control={<TextField id="ntfy-server" value={server.field.mixed ? null : String(server.field.value)} onCommit={server.set} validate={(text) => (/^https?:\/\/[^\s/?#]+[^\s?#]*$/i.test(text) ? null : t("dash.push.error.server"))} />}
      />
      <SettingRow
        {...topic.row}
        description={t("dash.push.field.ntfyTopic.help")}
        controlId="ntfy-topic"
        stacked
        control={
          <TextField
            id="ntfy-topic"
            value={topic.field.mixed ? null : String(topic.field.value)}
            placeholder={t("dash.push.field.ntfyTopic.placeholder")}
            onCommit={topic.set}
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
  const { workspace, updateSelf } = useApp();
  const notify = useToast();
  const [token, setToken] = useState("");
  const [pending, setPending] = useState<"save" | "clear" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const owner = workspace.primary;
  if (!owner) return null;

  const send = async (value: string | null) => {
    setPending(value === null ? "clear" : "save");
    setError(null);
    try {
      const { ntfyTokenSet } = await api.put<{ ntfyTokenSet: boolean }>("api/ntfy-token", { token: value });
      updateSelf({ ntfyTokenSet });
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
      description={owner.self ? t("dash.push.token.help") : t("dash.push.token.peer", { name: owner.name })}
      extraBadge={
        <>
          {owner.self && workspace.slots.length > 1 && <Badge>{t("dash.device.thisDevice")}</Badge>}
          <Badge tone={owner.ntfyTokenSet ? "primary" : "neutral"}>{t(owner.ntfyTokenSet ? "dash.push.token.set" : "dash.push.token.notSet")}</Badge>
        </>
      }
      controlId="ntfy-token"
      stacked
      control={
        owner.self ? (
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
              <Button variant="outline" loading={pending === "clear"} disabled={!owner.ntfyTokenSet || pending !== null} onClick={() => send(null)}>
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

function useSampleHost() {
  const { workspace } = useApp();
  const selfName = useSelfName();
  const primary = workspace.primary;
  return ((primary?.self ? selfName : primary?.name) ?? "laptop").split(".")[0];
}

function ChipsRow({ preview }: { preview: Settings }) {
  const { t } = useTranslation();
  const { meta } = useApp();
  const listText = useListText();
  const chipName = (id: string) => t(`dash.push.chip.${id}`);
  const chips = useSetting(["pushFormat", "chips"], t("dash.push.field.mode.option.chips"), (value) => listText((value as string[]).map(chipName)));
  const dragged = useRef<{ id: string; dropped: boolean } | null>(null);
  const [dragOrder, setDragOrder] = useState<string[] | null>(null);
  const list = dragOrder ?? preview.pushFormat.chips;
  const order = [...list, ...meta.chips.filter((id) => !list.includes(id))];
  const host = useSampleHost();
  const context = { project: translator(preview.language)("push.testProject"), host };
  const moved = (id: string, index: number) => list.filter((chip) => chip !== id).toSpliced(index, 0, id);
  const place = (id: string, index: number) => {
    const focused = document.activeElement;
    chips.set(moved(id, index));
    if (focused instanceof HTMLElement) requestAnimationFrame(() => focused.focus({ preventScroll: true }));
  };

  return (
    <SettingRow
      {...chips.row}
      description={t("dash.push.chipsHelp")}
      stacked
      control={
        <ul className="divide-y rounded-lg border">
          {order.map((id) => {
            const index = list.indexOf(id);
            const included = index !== -1;
            const sample = renderChips([id], SAMPLE_BROKE, context, preview) || "—";
            return (
              <li
                key={id}
                onDragOver={(event) => {
                  const drag = dragged.current;
                  if (!drag || !included) return;
                  event.preventDefault();
                  if (drag.id !== id) setDragOrder(moved(drag.id, index));
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (dragged.current) dragged.current.dropped = true;
                }}
                onKeyDown={(event) => {
                  const step = event.altKey && included ? { ArrowUp: -1, ArrowDown: 1 }[event.key] : undefined;
                  if (!step || list[index + step] === undefined) return;
                  event.preventDefault();
                  place(id, index + step);
                }}
                className={cn("flex min-w-0 items-center gap-1.5 py-1.5 pr-2.5 pl-1", dragged.current?.id === id && dragOrder && "opacity-50")}
              >
                <span
                  aria-hidden
                  draggable={included}
                  onDragStart={(event) => {
                    const row = event.currentTarget.parentElement as HTMLElement;
                    const box = row.getBoundingClientRect();
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", chipName(id));
                    event.dataTransfer.setDragImage(row, event.clientX - box.left, event.clientY - box.top);
                    dragged.current = { id, dropped: false };
                    setDragOrder(list);
                  }}
                  onDragEnd={() => {
                    if (dragged.current?.dropped && dragOrder) chips.set(dragOrder);
                    dragged.current = null;
                    setDragOrder(null);
                  }}
                  className={cn("grid size-6 shrink-0 place-items-center text-muted-foreground", included ? "cursor-grab active:cursor-grabbing" : "invisible")}
                >
                  <GripVertical className="size-4" />
                </span>
                <label className="flex min-w-0 flex-1 items-center gap-2.5 py-1">
                  <input
                    type="checkbox"
                    checked={included}
                    disabled={included && list.length === 1}
                    aria-keyshortcuts={included ? "Alt+ArrowUp Alt+ArrowDown" : undefined}
                    onChange={(event) => chips.set(event.target.checked ? [...list, id] : list.filter((chip) => chip !== id))}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span className={cn("shrink-0 text-body", !included && "text-muted-foreground")}>{chipName(id)}</span>
                  <span className="min-w-0 truncate font-mono text-caption text-muted-foreground">{sample}</span>
                </label>
                <div className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="icon" aria-label={t("dash.push.moveUp", { name: chipName(id) })} disabled={!included || index === 0} onClick={() => place(id, index - 1)}>
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={t("dash.push.moveDown", { name: chipName(id) })} disabled={!included || index === list.length - 1} onClick={() => place(id, index + 1)}>
                    <ArrowDown aria-hidden />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      }
    />
  );
}

function FormatRows({ preview }: { preview: Settings }) {
  const { t } = useTranslation();
  const { meta } = useApp();
  const defaultTitle = translator(preview.language)("push.defaultTitle");
  const mode = useSetting(["pushFormat", "mode"], t("dash.push.field.mode.label"), (value) => t(`dash.push.field.mode.option.${value}`));
  const title = useSetting(["pushFormat", "title"], t("dash.push.field.title.label"), (value) => String(value) || defaultTitle);
  const body = useSetting(["pushFormat", "body"], t("dash.push.field.body.label"), String);
  const tags = useSetting(["pushFormat", "tags"], t("dash.push.field.tags.label"), (value) => (value as string[]).join(", ") || t("dash.common.none"));
  const priority = useSetting(["pushFormat", "priority"], t("dash.push.field.priority.label"), (value) => t(`dash.push.priority.${value}`));
  const showChips = mode.field.mixed || mode.field.value === "chips";
  const showBody = mode.field.mixed || mode.field.value === "template";
  const titleText = useCommittedText(title.field.mixed ? "" : String(title.field.value), (text) => {
    const error = templateError(text, TITLE_MAX, false, t);
    if (!error) title.set(text);
    return error;
  });
  const bodyText = useCommittedText(body.field.mixed ? "" : String(body.field.value), (text) => {
    const error = templateError(text, BODY_MAX, true, t);
    if (!error) body.set(text);
    return error;
  });
  const lastField = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const titleId = useId();
  const bodyId = useId();

  const insert = (name: string) => {
    const field = (lastField.current?.isConnected ? lastField.current : null) ?? (document.getElementById(showBody ? bodyId : titleId) as HTMLInputElement | null);
    if (!field) return;
    const target = field.id === bodyId ? bodyText : titleText;
    const start = field.selectionStart ?? target.text.length;
    const end = field.selectionEnd ?? target.text.length;
    const token = `{${name}}`;
    target.setText(target.text.slice(0, start) + token + target.text.slice(end));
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
        {...mode.row}
        description={t("dash.push.field.mode.help")}
        control={<Segmented label={mode.row.label} value={mode.field.mixed ? null : String(mode.field.value)} onChange={mode.set} options={["chips", "template"].map((option) => ({ value: option, label: t(`dash.push.field.mode.option.${option}`) }))} />}
      />
      {showChips && <ChipsRow preview={preview} />}
      {showBody && (
        <SettingRow
          {...body.row}
          description={t("dash.push.field.body.help")}
          controlId={bodyId}
          stacked
          control={
            <div className="flex flex-col gap-2">
              <textarea
                id={bodyId}
                rows={3}
                value={bodyText.text}
                placeholder={body.field.mixed ? t("dash.settings.mixed") : undefined}
                spellCheck={false}
                aria-invalid={bodyText.error ? true : undefined}
                aria-describedby={bodyText.error ? `${bodyId}-error` : undefined}
                onFocus={(event) => {
                  lastField.current = event.currentTarget;
                  bodyText.focus();
                }}
                onChange={(event) => bodyText.setText(event.target.value)}
                onBlur={bodyText.finish}
                className={cn(FIELD, "h-auto max-h-48 min-h-20 w-full py-1.5 font-mono any-pointer-coarse:h-auto")}
              />
              {bodyText.error && (
                <p id={`${bodyId}-error`} role="alert" className="text-caption text-destructive">
                  {bodyText.error}
                </p>
              )}
              {placeholderList}
            </div>
          }
        />
      )}
      <SettingRow
        {...title.row}
        description={t("dash.push.field.title.help")}
        controlId={titleId}
        stacked
        control={
          <div className="flex flex-col gap-2">
            <input
              id={titleId}
              type="text"
              value={titleText.text}
              placeholder={title.field.mixed ? t("dash.settings.mixed") : defaultTitle}
              spellCheck={false}
              aria-invalid={titleText.error ? true : undefined}
              aria-describedby={titleText.error ? `${titleId}-error` : undefined}
              onFocus={(event) => {
                lastField.current = event.currentTarget;
                titleText.focus();
              }}
              onChange={(event) => titleText.setText(event.target.value)}
              onBlur={titleText.finish}
              onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
              className={cn(FIELD, "w-full font-mono")}
            />
            {titleText.error && (
              <p id={`${titleId}-error`} role="alert" className="text-caption text-destructive">
                {titleText.error}
              </p>
            )}
            {!showBody && placeholderList}
          </div>
        }
      />
      <SettingRow
        {...tags.row}
        description={t("dash.push.field.tags.help")}
        controlId="push-tags"
        stacked
        control={
          <TextField
            id="push-tags"
            value={tags.field.mixed ? null : (tags.field.value as string[]).join(", ")}
            placeholder="warning, robot"
            validate={(text) => {
              const list = text.split(/[\s,]+/).filter(Boolean);
              return list.length <= 10 && list.every((tag) => TAG.test(tag)) ? null : t("dash.push.error.tags");
            }}
            onCommit={(text) => tags.set(text.split(/[\s,]+/).filter(Boolean))}
          />
        }
      />
      <SettingRow
        {...priority.row}
        description={t("dash.push.field.priority.help")}
        controlId="push-priority"
        control={
          <PopUpButton
            id="push-priority"
            label={t("dash.push.field.priority.label")}
            value={priority.field.mixed ? null : String(priority.field.value)}
            placeholder={t("dash.settings.mixed")}
            onChange={(level) => priority.set(Number(level))}
            options={PRIORITIES.map((level) => ({ value: String(level), label: `${level} · ${t(`dash.push.priority.${level}`)}` }))}
          />
        }
      />
    </RowGroup>
  );
}

function PreviewCard({ preview }: { preview: Settings }) {
  const { t } = useTranslation();
  const { meta, workspace } = useApp();
  const notify = useToast();
  const host = useSampleHost();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const content = pushContent(SAMPLE_BROKE, { project: translator(preview.language)("push.testProject"), host }, preview);
  const language = meta.languages.find(({ code }) => code === preview.language)?.name ?? preview.language;
  const self = workspace.slots.filter(isReady).find((slot) => slot.self);
  const saving = PUSH_PATHS.some((path) => workspace.outcome(path)?.status === "saving");
  const blocked = !self ? t("dash.push.test.peer", { name: workspace.primary?.name ?? t("dash.device.unknown") }) : self.settings.ntfyTopic === "" ? t("dash.push.test.noTopic") : null;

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
        <PreviewCaption />
        <Button variant="secondary" loading={sending} disabled={blocked !== null || saving} onClick={test} className="self-start">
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
  if (!workspace.primary) return null;
  const preview = workspace.primary.settings;
  return (
    <div className="@container">
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_20rem] @3xl:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          <DeliveryRows preview={preview} />
          <FormatRows preview={preview} />
        </div>
        <div className="@3xl:sticky @3xl:top-4">
          <PreviewCard preview={preview} />
        </div>
      </div>
    </div>
  );
}

export function PushFormat({ device }: { device: string | null }) {
  const { t } = useTranslation();
  return (
    <div className="pb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-title font-semibold">{t("dash.push.title")}</h1>
        <ScopePicker device={device} />
      </div>
      <WorkspaceGate>
        <PushBody />
      </WorkspaceGate>
    </div>
  );
}
