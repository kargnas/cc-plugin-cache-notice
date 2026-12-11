import { ChevronDown, ChevronRight, RefreshCw } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api, errorText } from "../api";
import { CauseMark, Scatter, type Point } from "../components/Scatter";
import { Badge, Button, Card, CardHeader, cn, Notice, Segmented, Spinner } from "../components/ui";
import { causeTable, DEFAULT_WINDOW, describeBreak, gatewayFacts, gatewayLine, hiddenKinds, reportTotals, toggleHidden, uncoveredText, WINDOWS } from "../report.mjs";
import { href, navigate, type Route } from "../router";

type Gateway = { accountChanged: boolean | null; account?: string | null; prevAccount?: string | null; causes: { kind: string; from?: string; to?: string }[]; responseModel: string | null; cacheTtl: string | null };

type Entry = {
  at: string;
  device: string;
  deviceName: string;
  session: string | null;
  responseId: string | null;
  model: string | null;
  read: number | null;
  write: number | null;
  input: number | null;
  hit: number | null;
  cause: { kind: string; [key: string]: unknown };
  causeText: string;
  project: string | null;
  push: string | null;
  gateway?: Gateway;
};

type Unreachable = { id: string; name: string; reason: string };
type History = { entries: Entry[]; unreachable: Unreachable[]; gateway?: { mode: string; reason?: string } };
type Counts = { devices: { id: string; name: string; countedFrom?: string | null }[]; total: Record<string, { responses: number; breaks: number }>; unreachable: Unreachable[] };
type Loaded = { history: History; counts: Counts; since: number; until: number };
type WindowKey = keyof typeof WINDOWS;

const GATEWAY_DOTS: Record<string, string> = { live: "bg-live", neutral: "bg-muted-foreground", warning: "bg-warning" };

const rowId = (entry: Entry) => `${entry.device}:${entry.responseId ?? entry.at}`;

export function Report({ route }: { route: Route }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const windowParam = route.params.get("window") ?? DEFAULT_WINDOW;
  const windowKey = (Object.hasOwn(WINDOWS, windowParam) ? windowParam : DEFAULT_WINDOW) as WindowKey;
  const hideParam = route.params.get("hide");
  const hidden = hiddenKinds(hideParam);
  const [data, setData] = useState<{ status: "loading" } | { status: "error"; error: string } | ({ status: "ready" } & Loaded)>({ status: "loading" });
  const [generation, setGeneration] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    const until = Date.now();
    const since = until - WINDOWS[windowKey];
    const query = `since=${encodeURIComponent(new Date(since).toISOString())}`;
    setData({ status: "loading" });
    Promise.all([api.get<History>(`api/fleet/history?${query}`), api.get<Counts>(`api/fleet/counts?${query}`)])
      .then(([history, counts]) => current && setData({ status: "ready", history, counts, since, until }))
      .catch((failure) => current && setData({ status: "error", error: errorText(failure) }));
    return () => {
      current = false;
    };
  }, [windowKey, generation]);

  const setParams = (params: Record<string, string | null>, replace = false) => navigate(href(["report"], { window: windowKey === DEFAULT_WINDOW ? null : windowKey, from: route.params.get("from"), to: route.params.get("to"), hide: hideParam, ...params }), { replace });

  const header = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-title font-semibold">{t("dash.report.title")}</h1>
      <div className="flex items-center gap-2">
        <Segmented
          label={t("dash.report.window")}
          value={windowKey}
          onChange={(next) => navigate(href(["report"], { window: next === DEFAULT_WINDOW ? null : next, hide: hideParam }))}
          options={(Object.keys(WINDOWS) as WindowKey[]).map((key) => ({ value: key, label: t(`dash.report.windowOption.${key}`) }))}
        />
        <Button variant="ghost" size="icon" aria-label={t("dash.report.refresh")} title={t("dash.report.refresh")} loading={data.status === "loading"} onClick={() => setGeneration((value) => value + 1)}>
          {data.status !== "loading" && <RefreshCw aria-hidden />}
        </Button>
      </div>
    </div>
  );

  if (data.status === "loading") {
    return (
      <div>
        {header}
        <div aria-busy className="grid min-h-64 place-items-center">
          <Spinner label={t("dash.report.loading")} />
        </div>
      </div>
    );
  }
  if (data.status === "error") {
    return (
      <div>
        {header}
        <Notice tone="critical" action={<Button onClick={() => setGeneration((value) => value + 1)}>{t("dash.common.retry")}</Button>}>
          {t("dash.report.failed", { error: data.error })}
        </Notice>
      </div>
    );
  }

  const { history, counts, since, until } = data;
  const zoomFrom = Number(route.params.get("from"));
  const zoomTo = Number(route.params.get("to"));
  const zoomed = Number.isFinite(zoomFrom) && Number.isFinite(zoomTo) && zoomFrom > 0 && zoomTo > zoomFrom;
  const domain: [number, number] = zoomed ? [Math.max(since, zoomFrom), Math.min(until, zoomTo)] : [since, until];
  const rows = history.entries
    .filter((entry) => Date.parse(entry.at) >= since)
    .map((entry) => ({ entry, id: rowId(entry), time: Date.parse(entry.at), ...describeBreak(entry, t) }));
  const inRange = rows.filter((row) => row.time >= domain[0] && row.time <= domain[1]);
  const totals = reportTotals(counts, since, rows.length);
  const number = new Intl.NumberFormat(language);
  const percent = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 2 });
  const timeFormat = new Intl.DateTimeFormat(language, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  const uncovered = totals.uncovered.map((device: Counts["devices"][number]) => uncoveredText(device, t, (time: number) => timeFormat.format(time))).join(" ");
  const unreachable = [...new Map([...history.unreachable, ...counts.unreachable].map((device) => [device.id, device])).values()];
  const gateway = gatewayLine(history.gateway, t);
  const devices = new Set(rows.map((row) => row.entry.device));
  const points: Point[] = rows
    .filter((row) => Number.isFinite(row.entry.write) && !hidden.includes(row.kind))
    .map((row) => ({
      id: row.id,
      x: row.time,
      y: row.entry.write as number,
      kind: row.kind,
      title: [row.label, timeFormat.format(row.time), t("dash.report.tokensWritten", { value: number.format(row.entry.write as number) }), ...(devices.size > 1 ? [row.entry.deviceName] : [])].join("\n"),
    }));
  const table = causeTable(inRange);
  const kinds = [...new Set(rows.map((row) => row.kind))];
  const allHidden = kinds.every((kind) => hidden.includes(kind));
  const drawn = points.filter((point) => point.x >= domain[0] && point.x <= domain[1]).length;
  const select = (id: string) => {
    setSelected(id);
    setOpen(id);
    requestAnimationFrame(() => document.getElementById(`break-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };

  return (
    <div className="flex flex-col gap-4 pb-8">
      {header}
      <p className="text-body text-muted-foreground">
        <span className="font-mono text-foreground tabular-nums">{totals.responses === null ? "—" : number.format(totals.responses)}</span> {t("dash.report.responses", { count: totals.responses ?? 0 })}
        {" · "}
        <span className="font-mono text-foreground tabular-nums">{number.format(totals.breaks)}</span> {t("dash.report.breaks", { count: totals.breaks })}
        {" · "}
        <span className="font-mono text-foreground tabular-nums">{totals.rate === null ? "—" : percent.format(totals.rate)}</span> {t("dash.report.breakRate")}
      </p>
      {uncovered && <p className="-mt-2 text-caption text-muted-foreground">{t("dash.report.rateUnavailable", { reasons: uncovered })}</p>}
      {gateway && (
        <p className="-mt-2 text-caption text-muted-foreground">
          <span aria-hidden className={cn("mr-2 inline-block size-1.5 translate-y-[-1px] rounded-full align-middle forced-colors:bg-[CanvasText]", GATEWAY_DOTS[gateway.tone])} />
          {gateway.text}
          {gateway.action && (
            <a href={href(["settings", "gateway"])} className="ml-2 text-primary underline-offset-2 outline-hidden hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
              {t(`dash.report.gateway.${gateway.action}`)}
            </a>
          )}
        </p>
      )}
      {unreachable.length > 0 && (
        <Notice tone="warning">
          <ul className="flex flex-col gap-0.5">
            {unreachable.map((device) => (
              <li key={device.id}>{t("dash.report.unreachable", { name: device.name, reason: device.reason })}</li>
            ))}
          </ul>
        </Notice>
      )}
      {totals.breaks > rows.length && <p className="text-caption text-muted-foreground">{t("dash.report.partial", { shown: number.format(rows.length), total: number.format(totals.breaks) })}</p>}

      <Card aria-labelledby="chart-title">
        <CardHeader
          id="chart-title"
          title={t("dash.report.chart.title")}
          actions={
            zoomed && (
              <>
                <span className="font-mono text-caption text-muted-foreground tabular-nums">{`${timeFormat.format(domain[0])} – ${timeFormat.format(domain[1])}`}</span>
                <Button size="sm" variant="outline" onClick={() => setParams({ from: null, to: null })}>
                  {t("dash.report.chart.reset")}
                </Button>
              </>
            )
          }
        />
        <div className="p-3">
          {rows.length === 0 ? (
            <p className="grid min-h-40 place-items-center text-body text-muted-foreground">{t("dash.report.empty", { window: t(`dash.report.windowLong.${windowKey}`) })}</p>
          ) : (
            <>
              {allHidden ? (
                <p className="grid h-60 place-items-center text-center text-body text-muted-foreground">{t("dash.report.chart.allHidden")}</p>
              ) : (
                <Scatter
                  points={points}
                  domain={domain}
                  language={language}
                  selected={selected}
                  label={t("dash.report.chart.label", { count: drawn, from: timeFormat.format(domain[0]), to: timeFormat.format(domain[1]) })}
                  onZoom={([from, to]) => setParams({ from: String(Math.round(from)), to: String(Math.round(to)) })}
                  onSelect={select}
                />
              )}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <ul aria-label={t("dash.report.chart.legend")} className="flex flex-wrap gap-x-3 gap-y-1 any-pointer-coarse:gap-y-2">
                  {kinds.map((kind) => {
                    const shown = !hidden.includes(kind);
                    return (
                      <li key={kind}>
                        <button
                          type="button"
                          aria-pressed={shown}
                          onClick={() => setParams({ hide: toggleHidden(hidden, kind) }, true)}
                          className={cn("relative touch-hit -mx-1 flex items-center gap-1.5 rounded-md px-1 text-caption outline-hidden hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 any-pointer-coarse:h-9", !shown && "text-muted-foreground line-through opacity-60")}
                        >
                          <CauseMark kind={kind} />
                          {t(`dash.report.cause.${kind}.label`)}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-caption text-muted-foreground">
                  <span className="pointer-coarse:hidden">{t("dash.report.chart.helpMouse")}</span>
                  <span className="hidden pointer-coarse:inline">{t("dash.report.chart.helpTouch")}</span>
                </p>
              </div>
            </>
          )}
        </div>
      </Card>

      {rows.length > 0 && (
        <Card aria-labelledby="causes-title">
          <CardHeader id="causes-title" title={t("dash.report.causes.title")} />
          <div className="relative overflow-x-auto overscroll-x-contain">
            <table className="w-full text-body">
              <thead>
                <tr className="border-b text-left text-caption text-muted-foreground">
                  <th scope="col" className="px-4 py-2 font-medium">
                    {t("dash.report.causes.cause")}
                  </th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">
                    {t("dash.report.causes.count")}
                  </th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">
                    {t("dash.report.causes.written")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {table.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-3 text-muted-foreground">
                      {t("dash.report.emptyRange")}
                    </td>
                  </tr>
                )}
                {table.map((group) => (
                  <tr key={group.kind} className="align-top">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2 font-medium">
                        <CauseMark kind={group.kind} />
                        {t(`dash.report.cause.${group.kind}.label`)}
                      </div>
                      <p className="mt-0.5 text-caption text-muted-foreground">{t(`dash.report.cause.${group.kind}.description`)}</p>
                      {group.fromGateway > 0 && <p className="mt-0.5 text-caption text-muted-foreground">{t("dash.report.causes.fromGateway", { count: group.fromGateway })}</p>}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums">{number.format(group.count)}</td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums">{number.format(group.written)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {rows.length > 0 && (
        <Card aria-labelledby="breaks-title" className="@container">
          <CardHeader id="breaks-title" title={t("dash.report.list.title", { count: inRange.length })} />
          <div className="relative overflow-x-auto overscroll-x-contain">
            <table className="w-full text-body">
              <thead>
                <tr className="border-b text-left text-caption text-muted-foreground">
                  <th scope="col" className="w-8 px-2 py-2">
                    <span className="sr-only">{t("dash.report.list.details")}</span>
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium whitespace-nowrap">
                    {t("dash.report.list.time")}
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    {t("dash.report.list.cause")}
                  </th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">
                    {t("dash.report.list.written")}
                  </th>
                  <th scope="col" className="hidden px-2 py-2 font-medium @2xl:table-cell">
                    {t("dash.report.list.device")}
                  </th>
                  <th scope="col" className="hidden px-4 py-2 font-medium @3xl:table-cell">
                    {t("dash.report.list.change")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {inRange.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-3 text-muted-foreground">
                      {t("dash.report.emptyRange")}
                    </td>
                  </tr>
                )}
                {inRange.map((row) => {
                  const expanded = open === row.id;
                  const entry = row.entry;
                  const facts = gatewayFacts(entry.gateway, t);
                  return (
                    <Fragment key={row.id}>
                      <tr id={`break-${row.id}`} onClick={() => setOpen(expanded ? null : row.id)} className={cn("cursor-pointer border-b align-top transition-colors hover:bg-accent", selected === row.id && "bg-primary/10 dark:bg-primary/14")}>
                        <td className="px-2 py-2">
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-label={t("dash.report.list.toggle", { time: timeFormat.format(row.time) })}
                            onClick={(event) => {
                              event.stopPropagation();
                              setOpen(expanded ? null : row.id);
                            }}
                            className="relative touch-hit grid size-6 place-items-center rounded-md text-muted-foreground outline-hidden hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
                          >
                            {expanded ? <ChevronDown aria-hidden className="size-4" /> : <ChevronRight aria-hidden className="size-4" />}
                          </button>
                        </td>
                        <td className="px-2 py-2 font-mono tabular-nums @md:whitespace-nowrap">{timeFormat.format(row.time)}</td>
                        <td className="px-2 py-2">
                          <div className="flex items-start gap-1.5">
                            <span className="flex h-5 items-center">
                              <CauseMark kind={row.kind} />
                            </span>
                            <span className="min-w-0">
                              {row.label}
                              {row.source === "gateway" && <Badge tone="primary" className="ml-1.5 align-[1px]">{t("dash.report.fromGateway")}</Badge>}
                            </span>
                          </div>
                          {row.change && <p className="mt-0.5 font-mono text-caption text-muted-foreground wrap-anywhere @3xl:hidden">{row.change}</p>}
                        </td>
                        <td className="px-2 py-2 text-right font-mono tabular-nums">{entry.write === null ? "—" : number.format(entry.write)}</td>
                        <td className="hidden px-2 py-2 whitespace-nowrap @2xl:table-cell">{entry.deviceName}</td>
                        <td className="hidden px-4 py-2 font-mono text-caption @3xl:table-cell">{row.change || "—"}</td>
                      </tr>
                      {expanded && (
                        <tr className="border-b bg-muted/50">
                          <td />
                          <td colSpan={5} className="px-2 py-3">
                            <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(12rem,100%),1fr))] gap-x-4 gap-y-2">
                              <Detail label={t("dash.report.detail.device")} value={entry.deviceName} />
                              <Detail label={t("dash.report.detail.model")} value={entry.model ?? "—"} mono />
                              <Detail label={t("dash.report.detail.tokens")} value={t("dash.report.detail.tokensValue", { read: entry.read === null ? "—" : number.format(entry.read), write: entry.write === null ? "—" : number.format(entry.write) })} mono />
                              <Detail label={t("dash.report.detail.hit")} value={entry.hit === null ? "—" : `${entry.hit}%`} mono />
                              <Detail label={t("dash.report.detail.project")} value={entry.project ?? "—"} />
                              <Detail label={t("dash.report.detail.cause")} value={`${row.label} (${t(row.source === "gateway" ? "dash.report.detail.sourceGateway" : "dash.report.detail.sourceLocal")})`} />
                              {row.source === "gateway" && <Detail label={t("dash.report.detail.localCause")} value={entry.causeText} />}
                              {row.change && <Detail label={t("dash.report.list.change")} value={row.change} mono />}
                              {facts.map((fact) => (
                                <Detail key={fact.label} label={fact.label} value={fact.value} mono />
                              ))}
                              <Detail label={t("dash.report.detail.push")} value={entry.push ?? "—"} />
                              <Detail label={t("dash.report.detail.responseId")} value={entry.responseId ?? "—"} mono />
                            </dl>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function Detail({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-caption text-muted-foreground">{label}</dt>
      <dd className={cn("text-body wrap-anywhere", mono && "font-mono")}>{value}</dd>
    </div>
  );
}
