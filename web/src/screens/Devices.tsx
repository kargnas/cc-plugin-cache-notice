import { RefreshCw } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { api, errorText, type Device, type Fleet, type PairingCode, type Settings, type SettingsMeta, type Source } from "../api";
import { Badge, Button, Card, CardHeader, cn, Dialog, FIELD, Notice, Spinner, Switch, useToast } from "../components/ui";
import { useApp } from "../state";

const POLL_MS = 1_000;
const POLL_TRIES = 15;

function useNow(active: boolean) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setTick((tick) => tick + 1), 1_000);
    return () => window.clearInterval(timer);
  }, [active]);
  return Date.now();
}

function relativeTime(iso: string | null, now: number, language: string, never: string) {
  if (!iso) return never;
  const seconds = Math.round((Date.parse(iso) - now) / 1000);
  const format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  if (Math.abs(seconds) < 60) return format.format(seconds, "second");
  if (Math.abs(seconds) < 3600) return format.format(Math.round(seconds / 60), "minute");
  if (Math.abs(seconds) < 86_400) return format.format(Math.round(seconds / 3600), "hour");
  return format.format(Math.round(seconds / 86_400), "day");
}

function PairingPanel({ fleet }: { fleet: Fleet | null }) {
  const { t } = useTranslation();
  const [code, setCode] = useState<PairingCode | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const now = useNow(code !== null);
  const left = code ? Math.max(0, Math.ceil((Date.parse(code.expiresAt) - now) / 1000)) : 0;
  const expired = code !== null && left === 0;
  const exposed = fleet ? Object.values(fleet.exposure).some((state) => state.active) : (code?.exposed ?? true);

  const show = async () => {
    setPending(true);
    setError(null);
    try {
      setCode(await api.post<PairingCode>("api/pairing-code"));
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card aria-labelledby="pairing-title">
      <CardHeader id="pairing-title" title={t("dash.devices.pairing.title")} />
      <div className="flex flex-col gap-3 p-4">
        <p className="text-body text-muted-foreground">{t("dash.devices.pairing.help")}</p>
        {!exposed && <Notice tone="warning">{t("dash.devices.pairing.hidden")}</Notice>}
        {code && !expired && (
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span aria-label={t("dash.devices.pairing.codeLabel", { code: code.code.split("").join(" ") })} className="font-mono text-kpi font-semibold tracking-[0.3em] tabular-nums">
              {code.code}
            </span>
            <span aria-live="off" className="font-mono text-body text-muted-foreground tabular-nums">
              {t("dash.devices.pairing.expiresIn", { time: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` })}
            </span>
          </div>
        )}
        {expired && <p className="text-body text-muted-foreground">{t("dash.devices.pairing.expired")}</p>}
        {(!code || expired) && (
          <Button variant="outline" loading={pending} onClick={show} className="self-start">
            {expired ? t("dash.devices.pairing.showNew") : t("dash.devices.pairing.show")}
          </Button>
        )}
        {error && <Notice tone="critical">{error}</Notice>}
      </div>
    </Card>
  );
}

function ExposureRow({ kind, fleet, settings, onChange }: { kind: "tailnet" | "lan"; fleet: Fleet | null; settings: Settings; onChange: (kind: "tailnet" | "lan", value: boolean) => Promise<void> }) {
  const { t } = useTranslation();
  const [pending, setPending] = useState(false);
  const state = fleet?.exposure[kind];
  const wanted = settings.server[kind];
  const toggle = async (value: boolean) => {
    setPending(true);
    await onChange(kind, value);
    setPending(false);
  };
  let status = null;
  if (pending) status = <Spinner label={t("dash.devices.exposure.applying")} className="text-caption" />;
  else if (state?.error) status = <p className="text-caption text-destructive">{state.error}</p>;
  else if (wanted && state?.active) status = <p className="font-mono text-caption text-muted-foreground wrap-anywhere">{state.url ? t("dash.devices.exposure.activeAt", { url: state.url }) : t("dash.devices.exposure.active")}</p>;
  return (
    <div className="flex items-start gap-3 p-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-body font-medium">{t(`dash.devices.exposure.${kind}.label`)}</span>
          {wanted && state?.active && <Badge tone="live">{t("dash.devices.exposure.on")}</Badge>}
        </div>
        <p className="mt-0.5 text-caption text-muted-foreground">{t(`dash.devices.exposure.${kind}.help`)}</p>
        {kind === "lan" && <p className="mt-1 text-caption text-warning">{t("dash.devices.exposure.lan.warning")}</p>}
        <div className="mt-1">{status}</div>
      </div>
      <Switch checked={wanted} disabled={pending} label={t(`dash.devices.exposure.${kind}.label`)} onChange={toggle} />
    </div>
  );
}

function SourceLine({ name, source }: { name: string; source: Source | undefined }) {
  const { t } = useTranslation();
  if (!source) return null;
  return (
    <li className="flex min-w-0 items-baseline gap-2 text-caption">
      <span aria-hidden className={cn("size-1.5 shrink-0 translate-y-[-1px] rounded-full forced-colors:bg-[CanvasText]", source.available ? "bg-live" : "bg-warning")} />
      <span className="font-medium">{name}</span>
      <span className="min-w-0 text-muted-foreground">{source.available ? t("dash.devices.sources.available") : source.message}</span>
    </li>
  );
}

function DeviceStatus({ device }: { device: Device }) {
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden className={cn("size-1.5 rounded-full forced-colors:bg-[CanvasText]", device.reachable ? "bg-live" : "bg-warning")} />
      {device.self ? t("dash.devices.list.running") : device.reachable ? t("dash.devices.list.reachable") : t("dash.devices.list.unreachable")}
    </span>
  );
}

function PairDialog({ device, onClose, onPaired }: { device: Device | null; onClose: () => void; onPaired: (name: string) => void }) {
  const { t } = useTranslation();
  const id = useId();
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCode("");
    setError(null);
  }, [device?.id]);

  const submit = async () => {
    if (!device) return;
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) {
      setError(t("dash.devices.pair.codeFormat"));
      return;
    }
    setPending(true);
    setError(null);
    try {
      await api.post("api/fleet/pair", { id: device.id, code: digits });
      onPaired(device.name);
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog
      open={device !== null}
      onClose={onClose}
      title={t("dash.devices.pair.title", { name: device?.name ?? "" })}
      description={t("dash.devices.pair.help", { name: device?.name ?? "" })}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            {t("dash.common.cancel")}
          </Button>
          <Button variant="primary" loading={pending} onClick={submit}>
            {t("dash.devices.pair.submit")}
          </Button>
        </>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        className="flex flex-col gap-1.5"
      >
        <label htmlFor={id} className="text-caption text-muted-foreground">
          {t("dash.devices.pair.codeLabel")}
        </label>
        <input
          id={id}
          autoFocus
          value={code}
          inputMode="numeric"
          autoComplete="one-time-code"
          enterKeyHint="go"
          maxLength={7}
          placeholder="123456"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => setCode(event.target.value)}
          className={cn(FIELD, "w-40 font-mono tracking-[0.2em]")}
        />
        {error && (
          <p id={`${id}-error`} role="alert" className="text-caption text-destructive">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}

export function Devices() {
  const { t, i18n } = useTranslation();
  const { fleet, meta, setMeta, workspace } = useApp();
  const notify = useToast();
  const [pairing, setPairing] = useState<Device | null>(null);
  const [unpairing, setUnpairing] = useState<Device | null>(null);
  const [unpairPending, setUnpairPending] = useState(false);
  const [exposureError, setExposureError] = useState<string | null>(null);
  const now = useNow(true);
  const data = fleet.fleet;

  const changeExposure = async (kind: "tailnet" | "lan", value: boolean) => {
    setExposureError(null);
    try {
      const { settings } = await api.patch<{ settings: Settings }>("api/settings", { patch: { server: { [kind]: value } } });
      setMeta({ ...meta, settings });
      if (workspace.target.self) workspace.syncSaved(settings);
      for (let attempt = 0; attempt < POLL_TRIES; attempt += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, POLL_MS));
        const next = await fleet.reload();
        const state = next?.exposure[kind];
        if (!state || (state.enabled === value && (state.active === value || state.error))) break;
      }
    } catch (failure) {
      setExposureError(errorText(failure));
      const fresh = await api.get<SettingsMeta>("api/settings").catch(() => null);
      if (fresh) setMeta(fresh);
    }
  };

  const unpair = async () => {
    if (!unpairing) return;
    setUnpairPending(true);
    try {
      const answer = await api.delete<{ removed: boolean; peer: string; reason?: string }>(`api/fleet/peers/${encodeURIComponent(unpairing.id)}`);
      notify(answer.peer === "ok" ? t("dash.devices.unpair.done", { name: unpairing.name }) : t("dash.devices.unpair.doneLocal", { name: unpairing.name, reason: answer.reason ?? "" }));
      setUnpairing(null);
      await fleet.reload();
    } catch (failure) {
      notify(errorText(failure), "critical");
    } finally {
      setUnpairPending(false);
    }
  };

  const others = data?.devices.filter((device) => !device.self) ?? [];
  const self = data?.devices.find((device) => device.self);

  return (
    <div className="flex flex-col gap-4 pb-8">
      <h1 className="text-title font-semibold">{t("dash.devices.title")}</h1>
      <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(22rem,100%),1fr))] items-start">
        <PairingPanel fleet={data} />
        <Card aria-labelledby="exposure-title">
          <CardHeader id="exposure-title" title={t("dash.devices.exposure.title")} />
          <div className="divide-y">
            <ExposureRow kind="tailnet" fleet={data} settings={meta.settings} onChange={changeExposure} />
            <ExposureRow kind="lan" fleet={data} settings={meta.settings} onChange={changeExposure} />
          </div>
          {exposureError && <Notice tone="critical" className="m-3 mt-0">{exposureError}</Notice>}
        </Card>
      </div>

      <Card aria-labelledby="devices-title" aria-busy={fleet.loading || undefined} className="@container">
        <CardHeader
          id="devices-title"
          title={t("dash.devices.list.title")}
          actions={
            <Button variant="outline" size="sm" loading={fleet.loading} onClick={() => fleet.reload(true)}>
              {!fleet.loading && <RefreshCw aria-hidden />}
              {t("dash.devices.list.discover")}
            </Button>
          }
        />
        <div className="flex flex-col gap-1 border-b px-4 py-2">
          <ul className="flex flex-col gap-1">
            <SourceLine name={t("dash.devices.sources.tailnet")} source={data?.sources.tailnet} />
            <SourceLine name={t("dash.devices.sources.lan")} source={data?.sources.lan} />
          </ul>
          {data && <p className="text-caption text-muted-foreground">{t("dash.devices.sources.discoveredAt", { time: relativeTime(data.discoveredAt, now, i18n.language, "—") })}</p>}
        </div>
        {fleet.error && (
          <Notice tone="critical" className="m-3" action={<Button onClick={() => fleet.reload()}>{t("dash.common.retry")}</Button>}>
            {t("dash.devices.list.failed", { error: fleet.error })}
          </Notice>
        )}
        {!data && fleet.loading && (
          <div className="grid min-h-32 place-items-center">
            <Spinner label={t("dash.devices.list.discovering")} />
          </div>
        )}
        {data && (
          <div className="relative overflow-x-auto overscroll-x-contain">
            <table className="w-full text-body">
              <thead>
                <tr className="border-b text-left text-caption text-muted-foreground">
                  <th scope="col" className="px-4 py-2 font-medium">
                    {t("dash.devices.list.name")}
                  </th>
                  <th scope="col" className="hidden px-4 py-2 font-medium @2xl:table-cell">
                    {t("dash.devices.list.route")}
                  </th>
                  <th scope="col" className="hidden px-4 py-2 font-medium @xl:table-cell">
                    {t("dash.devices.list.version")}
                  </th>
                  <th scope="col" className="hidden px-4 py-2 font-medium @md:table-cell">
                    {t("dash.devices.list.status")}
                  </th>
                  <th scope="col" className="hidden px-4 py-2 font-medium @lg:table-cell">
                    {t("dash.devices.list.lastSeen")}
                  </th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">
                    <span className="sr-only">{t("dash.devices.list.actions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {[...(self ? [self] : []), ...others].map((device) => (
                  <tr key={device.id} className="align-top">
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium wrap-anywhere">{device.name}</span>
                        {device.self && <Badge>{t("dash.devices.list.thisDevice")}</Badge>}
                        {device.paired && <Badge tone="primary">{t("dash.devices.list.paired")}</Badge>}
                      </div>
                      <p className="mt-0.5 font-mono text-micro text-muted-foreground wrap-anywhere @2xl:hidden">{device.route ? `${t(`dash.devices.route.${device.route}`)} · ${device.routes[device.route]}` : t("dash.devices.route.none")}</p>
                      <div className="mt-1 @md:hidden">
                        <DeviceStatus device={device} />
                      </div>
                    </td>
                    <td className="hidden px-4 py-2 @2xl:table-cell">
                      {device.route ? (
                        <>
                          <div>{t(`dash.devices.route.${device.route}`)}</div>
                          <div className="font-mono text-micro text-muted-foreground wrap-anywhere">{device.routes[device.route]}</div>
                        </>
                      ) : (
                        <span className="text-muted-foreground">{t("dash.devices.route.none")}</span>
                      )}
                    </td>
                    <td className="hidden px-4 py-2 font-mono tabular-nums @xl:table-cell">{device.version ?? "—"}</td>
                    <td className="hidden px-4 py-2 @md:table-cell">
                      <DeviceStatus device={device} />
                    </td>
                    <td className="hidden px-4 py-2 whitespace-nowrap text-muted-foreground @lg:table-cell">{device.self ? "—" : relativeTime(device.lastSeen, now, i18n.language, t("dash.devices.list.never"))}</td>
                    <td className="px-4 py-2 text-right">
                      {!device.self && !device.paired && (
                        <Button size="sm" variant="outline" disabled={!device.reachable} onClick={() => setPairing(device)}>
                          {t("dash.devices.list.pair")}
                        </Button>
                      )}
                      {device.paired && (
                        <Button size="sm" variant="outline" onClick={() => setUnpairing(device)}>
                          {t("dash.devices.list.unpair")}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {others.length === 0 && <p className="border-t px-4 py-3 text-body text-muted-foreground">{t("dash.devices.list.empty")}</p>}
          </div>
        )}
      </Card>

      <PairDialog
        device={pairing}
        onClose={() => setPairing(null)}
        onPaired={(name) => {
          setPairing(null);
          notify(t("dash.devices.pair.done", { name }));
          void fleet.reload();
        }}
      />
      <Dialog
        open={unpairing !== null}
        onClose={() => !unpairPending && setUnpairing(null)}
        alert
        title={t("dash.devices.unpair.title", { name: unpairing?.name ?? "" })}
        description={t("dash.devices.unpair.body", { name: unpairing?.name ?? "" })}
        footer={
          <>
            <Button variant="secondary" onClick={() => setUnpairing(null)} disabled={unpairPending}>
              {t("dash.common.cancel")}
            </Button>
            <Button variant="destructive" loading={unpairPending} onClick={unpair}>
              {t("dash.devices.unpair.confirm")}
            </Button>
          </>
        }
      />
    </div>
  );
}
