import { ExternalLink } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api, errorText, type ZgapStatus } from "../api";
import { Badge, Button, buttonClass, clockText, Notice, Spinner, useNow, useToast } from "../components/ui";
import { RowGroup } from "../components/workspace-ui";
import { useApp } from "../state";

const POLL_MS = 2_000;
const STATE_TONES = { off: "neutral", pending: "warning", connected: "live", expired: "warning" } as const;

export function ZgapPanel() {
  const { t } = useTranslation();
  const { workspace } = useApp();
  const notify = useToast();
  const ready = workspace.state.status === "ready" ? workspace.state : null;
  const savedUrl = ready?.saved.zgap.url ?? "";
  const urlUnsaved = ready !== null && ready.draft.zgap.url !== ready.saved.zgap.url;
  const [status, setStatus] = useState<ZgapStatus | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"connect" | "disconnect" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const pending = status?.state === "pending";
  const now = useNow(pending);

  const load = useCallback(async () => {
    setReadError(null);
    try {
      setStatus(await api.get<ZgapStatus>("api/zgap"));
    } catch (failure) {
      setReadError(errorText(failure));
    }
  }, []);

  useEffect(() => {
    setStatus(null);
    setActionError(null);
    void load();
  }, [load, savedUrl]);

  useEffect(() => {
    if (!pending) return;
    let current = true;
    let timer = 0;
    const tick = async () => {
      try {
        const next = await api.get<ZgapStatus>("api/zgap");
        if (!current) return;
        setReadError(null);
        setStatus(next);
        if (next.state === "connected") notify(t("dash.zgap.connectedToast"));
        if (next.state === "pending") timer = window.setTimeout(tick, POLL_MS);
      } catch (failure) {
        if (!current) return;
        setReadError(errorText(failure));
        timer = window.setTimeout(tick, POLL_MS);
      }
    };
    timer = window.setTimeout(tick, POLL_MS);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [pending, notify, t]);

  const act = async (kind: "connect" | "disconnect", route: string, toast?: string) => {
    setBusy(kind);
    setActionError(null);
    try {
      setStatus(await api.post<ZgapStatus>(route));
      if (toast) notify(toast);
    } catch (failure) {
      setActionError(errorText(failure));
    } finally {
      setBusy(null);
    }
  };
  const connect = () => act("connect", "api/zgap/connect");
  const disconnect = (toast?: string) => act("disconnect", "api/zgap/disconnect", toast);

  const connectButton = (label: string) => (
    <div className="flex flex-col items-start gap-1">
      <Button variant="primary" loading={busy === "connect"} disabled={urlUnsaved} onClick={connect}>
        {label}
      </Button>
      {urlUnsaved && <p className="text-caption text-warning">{t("dash.zgap.saveUrlFirst")}</p>}
    </div>
  );

  let body;
  if (!status) {
    body = readError ? (
      <Notice
        tone="critical"
        action={
          <Button size="sm" onClick={load}>
            {t("dash.common.retry")}
          </Button>
        }
      >
        {t("dash.zgap.readFailed", { error: readError })}
      </Notice>
    ) : (
      <Spinner label={t("dash.zgap.loading")} />
    );
  } else if (status.state === "pending") {
    const left = Math.max(0, Math.ceil((Date.parse(status.pendingExpiresAt ?? "") - now) / 1000));
    body = (
      <>
        <p className="text-body text-muted-foreground">{t("dash.zgap.pendingHelp")}</p>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span aria-label={t("dash.zgap.codeLabel", { code: (status.userCode ?? "").split("").join(" ") })} className="font-mono text-kpi font-semibold tracking-[0.2em] tabular-nums select-all">
            {status.userCode}
          </span>
          <span aria-live="off" className="font-mono text-body text-muted-foreground tabular-nums">
            {t("dash.zgap.expiresIn", { time: clockText(left) })}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href={status.verificationUri} target="_blank" rel="noopener noreferrer" className={buttonClass("primary")}>
            <ExternalLink aria-hidden />
            {t("dash.zgap.open")}
          </a>
          <Button loading={busy === "disconnect"} onClick={() => disconnect()}>
            {t("dash.common.cancel")}
          </Button>
          <Spinner label={t("dash.zgap.waiting")} className="text-caption" />
        </div>
      </>
    );
  } else if (status.state === "connected") {
    body = (
      <>
        <p className="text-body text-muted-foreground">{t("dash.zgap.connectedHelp")}</p>
        <Button variant="outline" loading={busy === "disconnect"} onClick={() => disconnect(t("dash.zgap.disconnectedToast"))} className="self-start">
          {t("dash.zgap.disconnect")}
        </Button>
      </>
    );
  } else if (status.state === "expired") {
    body = (
      <>
        <Notice tone="warning">{t("dash.zgap.expired")}</Notice>
        {connectButton(t("dash.zgap.connectAgain"))}
      </>
    );
  } else {
    body = (
      <>
        <p className="text-body text-muted-foreground">{t("dash.zgap.help")}</p>
        {status.reason && <Notice tone="warning">{status.reason}</Notice>}
        {connectButton(t("dash.zgap.connect"))}
      </>
    );
  }

  return (
    <RowGroup title={t("dash.zgap.title")} actions={status && <Badge tone={STATE_TONES[status.state]}>{t(`dash.zgap.state.${status.state}`)}</Badge>}>
      <div id="zgap" aria-busy={(!status && !readError) || undefined} className="flex flex-col gap-3 p-3">
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-caption text-muted-foreground">
          <span>{t("dash.zgap.gateway")}</span>
          <code className="min-w-0 font-mono text-foreground wrap-anywhere">{status?.url ?? savedUrl}</code>
        </p>
        {body}
        {status && readError && <Notice tone="warning">{t("dash.zgap.pollFailed", { error: readError })}</Notice>}
        {actionError && <Notice tone="critical">{actionError}</Notice>}
      </div>
    </RowGroup>
  );
}
