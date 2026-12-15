import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import plugin from "../../../.claude-plugin/plugin.json";
import { BAR_MINUTES, timeBars, versionBadges } from "../report.mjs";
import { Button, cn } from "./ui";

export type Point = { id: string; x: number; y: number; kind: string; title: string };
export type Boundary = { id: string; at: number; number: number };
type Row = { time: number; kind: string; entry: { write: number | null } };
type Bar = { from: number; to: number; written: number; count: number; full: number; kinds: { kind: string; written: number; count: number }[] };

const LEFT = 52;
const RIGHT = 12;
const BADGE_ROW = 16;
const UNIT_Y = 26;
const BARS_TOP = 44;
const BARS_BOTTOM = BARS_TOP + 160;
const BARS_HEIGHT = BARS_BOTTOM + 36;
const LANE_TOP = 8;
const LANE_BOTTOM = 122;
const LANE_HEIGHT = LANE_BOTTOM + 28;
const MICRO_MONO_CHAR_PX = 11 * 0.6;
const BADGE_GAP_PX = 4;
const MIN_SLOT_PX = 22;
const MIN_BAR_PX = 3;
const MARK_MIN_PX = 13;
const MIN_SPAN_MS = 5 * 60_000;
const DRAG_PX = 6;
const HIT_PX = 10;
const RADIUS = 5;
const MINUTE = 60_000;
const DAY = 86_400_000;
const TIME_STEPS = [MINUTE, 5 * MINUTE, 10 * MINUTE, 15 * MINUTE, 30 * MINUTE, 60 * MINUTE, 2 * 60 * MINUTE, 3 * 60 * MINUTE, 6 * 60 * MINUTE, 12 * 60 * MINUTE, DAY];

const SHAPES: Record<string, { path: (r: number) => string; hollow: boolean }> = {
  expired: { path: (r) => `M${-r},0a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`, hollow: false },
  compaction: { path: (r) => `M${-r * 0.85},${-r * 0.85}h${r * 1.7}v${r * 1.7}h${-r * 1.7}z`, hollow: false },
  tools: { path: (r) => `M0,${-r * 1.1}L${r},${r * 0.75}H${-r}z`, hollow: false },
  model: { path: (r) => `M0,${-r * 1.15}L${r * 1.15},0L0,${r * 1.15}L${-r * 1.15},0z`, hollow: false },
  effort: { path: (r) => `M0,${r * 1.1}L${r},${-r * 0.75}H${-r}z`, hollow: false },
  account: { path: (r) => `M${-r * 0.35},${-r}h${r * 0.7}v${r * 0.65}h${r * 0.65}v${r * 0.7}h${-r * 0.65}v${r * 0.65}h${-r * 0.7}v${-r * 0.65}h${-r * 0.65}v${-r * 0.7}h${r * 0.65}z`, hollow: false },
  system: { path: (r) => `M${-r},${-r * 0.6}L${-r * 0.6},${-r}L0,${-r * 0.4}L${r * 0.6},${-r}L${r},${-r * 0.6}L${r * 0.4},0L${r},${r * 0.6}L${r * 0.6},${r}L0,${r * 0.4}L${-r * 0.6},${r}L${-r},${r * 0.6}L${-r * 0.4},0z`, hollow: false },
  edited: { path: (r) => `M0,${-r * 1.1}L${r * 1.1},0L0,${r * 1.1}L${-r * 1.1},0z`, hollow: true },
  first: { path: (r) => `M${-r * 0.9},0a${r * 0.9},${r * 0.9} 0 1,0 ${1.8 * r},0a${r * 0.9},${r * 0.9} 0 1,0 ${-1.8 * r},0`, hollow: true },
  unchanged: { path: (r) => `M0,${r * 1.1}L${r},${-r * 0.75}H${-r}z`, hollow: true },
  unknown: { path: (r) => `M${-r * 0.8},${-r * 0.8}h${r * 1.6}v${r * 1.6}h${-r * 1.6}z`, hollow: true },
};

export function CauseMark({ kind, size = 12 }: { kind: string; size?: number }) {
  const shape = SHAPES[kind] ?? SHAPES.unknown;
  return (
    <svg aria-hidden width={size} height={size} viewBox="-7 -7 14 14" className="shrink-0 overflow-visible">
      <path d={shape.path(5)} fill={shape.hollow ? "none" : `var(--cause-${kind})`} stroke={`var(--cause-${kind})`} strokeWidth={shape.hollow ? 1.75 : 0.5} />
    </svg>
  );
}

function niceStep(max: number, count: number) {
  const raw = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((factor) => factor * magnitude).find((step) => step >= raw) ?? 10 * magnitude;
}

function timeAxis(from: number, to: number, width: number, language: string) {
  const step = TIME_STEPS.find((candidate) => (to - from) / candidate <= Math.max(2, width / 90)) ?? DAY;
  const ticks: number[] = [];
  const start = new Date(from);
  if (step >= DAY) {
    for (let day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1); day.getTime() <= to; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) ticks.push(day.getTime());
  } else {
    const midnight = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
    for (let tick = midnight + Math.ceil((from - midnight) / step) * step; tick <= to; tick += step) ticks.push(tick);
  }
  const span = to - from;
  return ticks.map((tick) => {
    const date = new Date(tick);
    const atMidnight = date.getHours() === 0 && date.getMinutes() === 0;
    if (step >= DAY || (atMidnight && span <= 2 * DAY)) return { at: tick, text: new Intl.DateTimeFormat(language, { month: "short", day: "numeric" }).format(date) };
    if (span > 2 * DAY) return { at: tick, text: new Intl.DateTimeFormat(language, { weekday: "short", hour: "numeric" }).format(date) };
    return { at: tick, text: new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" }).format(date) };
  });
}

function barScale(bars: Bar[], language: string) {
  const peak = Math.max(1, ...bars.map((bar) => bar.full));
  const step = niceStep(peak, 4);
  const max = Math.ceil(peak / step) * step;
  const parts = new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 0 }).formatToParts(max);
  const unit = parts.find((part) => part.type === "compact")?.value ?? "";
  const shownInteger = Number(parts.filter((part) => part.type === "integer").map((part) => part.value).join(""));
  const divisor = unit && shownInteger ? 10 ** Math.round(Math.log10(max / shownInteger)) : 1;
  const tenths = new Intl.NumberFormat(language, { maximumFractionDigits: 1, useGrouping: false });
  const whole = new Intl.NumberFormat(language, { maximumFractionDigits: 0, useGrouping: false });
  const short = (value: number) => {
    const scaled = value / divisor;
    if (value > 0 && scaled < 0.05) return `<${tenths.format(0.1)}`;
    return (scaled < 10 ? tenths : whole).format(scaled);
  };
  return { max, step, unit, short };
}

function chooseBars(rows: Row[], hidden: string[], [from, to]: [number, number], plotWidth: number, language: string, count: Intl.NumberFormat) {
  let chosen: { bars: Bar[]; scale: ReturnType<typeof barScale> } | null = null;
  for (const minutes of BAR_MINUTES) {
    const slot = ((minutes * MINUTE) / (to - from)) * plotWidth;
    if (slot < MIN_SLOT_PX && minutes !== BAR_MINUTES.at(-1)) continue;
    const bars = timeBars(rows, from, to, minutes, hidden) as Bar[];
    const scale = barScale(bars, language);
    chosen = { bars, scale };
    const widest = Math.max(...bars.flatMap((bar) => [scale.short(bar.written).length, count.format(bar.count).length]));
    if (slot >= widest * MICRO_MONO_CHAR_PX + 4) break;
  }
  return chosen!;
}

function Markers({ boundaries, recorded, domain: [from, to], xOf, top, bottom, hatch, badges }: { boundaries: Boundary[]; recorded: number | null; domain: [number, number]; xOf: (time: number) => number; top: number; bottom: number; hatch: string; badges: boolean }) {
  const unrecordedTo = recorded === null ? from : Math.min(Math.max(recorded, from), to);
  const shown = boundaries.filter((boundary) => boundary.at > from && boundary.at < to);
  return (
    <g pointerEvents="none">
      <defs>
        <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--input)" strokeWidth="1.5" />
        </pattern>
      </defs>
      {unrecordedTo > from && <rect x={xOf(from)} y={top} width={xOf(unrecordedTo) - xOf(from)} height={bottom - top} fill={`url(#${hatch})`} />}
      {shown.map((boundary) => (
        <line key={boundary.id} x1={xOf(boundary.at)} x2={xOf(boundary.at)} y1={top} y2={bottom} stroke="var(--muted-foreground)" strokeDasharray="4 3" strokeOpacity={0.8} />
      ))}
      {badges &&
        versionBadges(
          shown.map((boundary) => ({ x: xOf(boundary.at), number: boundary.number })),
          MICRO_MONO_CHAR_PX,
          BADGE_GAP_PX,
        ).map((badge) => (
          <text key={badge.label} x={badge.x} y={8} dy="0.32em" textAnchor="middle" className="fill-muted-foreground font-mono text-micro tabular-nums">
            {badge.label}
          </text>
        ))}
    </g>
  );
}

export function BreakChart({
  rows,
  hidden,
  points,
  domain,
  recorded,
  boundaries,
  selected,
  highlighted,
  allHidden,
  onZoom,
  onSelect,
  onHover,
}: {
  rows: Row[];
  hidden: string[];
  points: Point[];
  domain: [number, number];
  recorded: number | null;
  boundaries: Boundary[];
  selected: string | null;
  highlighted: string | null;
  allHidden: boolean;
  onZoom: (range: [number, number]) => void;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const hatch = `hatch${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const wrapper = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ start: number; current: number } | null>(null);
  const [copied, setCopied] = useState<{ from: number; ok: boolean } | null>(null);

  useLayoutEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    setWidth(Math.max(240, element.clientWidth));
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.floor(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const [from, to] = domain;
  const plotWidth = width - LEFT - RIGHT;
  const number = new Intl.NumberFormat(language);
  const compact = new Intl.NumberFormat(language, { notation: "compact", maximumSignificantDigits: 3 });
  const dateTime = new Intl.DateTimeFormat(language, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  const clock = new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" });
  const range = (start: number, end: number) => `${dateTime.format(start)} – ${end - start < DAY && new Date(start).toDateString() === new Date(end - 1).toDateString() ? clock.format(end) : dateTime.format(end)}`;
  const unrecordedBar = (bar: Bar) => recorded !== null && bar.to <= recorded;
  const summary = (bar: Bar) => t(unrecordedBar(bar) ? "dash.report.chart.barUnrecorded" : "dash.report.chart.bar", { time: range(bar.from, bar.to), count: bar.count, written: compact.format(bar.written) });
  const causeLabel = (kind: string) => t(`dash.report.cause.${kind}.label`);

  if (width === 0) return <div ref={wrapper} className="w-full" style={{ height: BARS_HEIGHT }} />;

  const { bars, scale } = chooseBars(rows, hidden, domain, plotWidth, language, number);
  const xOf = (time: number) => LEFT + ((time - from) / (to - from)) * plotWidth;
  const yOf = (value: number) => BARS_BOTTOM - (value / scale.max) * (BARS_BOTTOM - BARS_TOP);
  const timeAt = (px: number) => from + ((Math.min(Math.max(px, LEFT), LEFT + plotWidth) - LEFT) / plotWidth) * (to - from);
  const indexAt = (px: number) => bars.findIndex((bar) => px >= xOf(bar.from) && px < xOf(bar.to));
  const busiest = bars.reduce((best, bar) => (bar.full > best.full || (bar.full === best.full && bar.count >= best.count) ? bar : best), bars[0]);
  const shown = (picked !== null && bars.find((bar) => picked >= bar.from && picked < bar.to)) || busiest;
  const yTicks = Array.from({ length: Math.round(scale.max / scale.step) + 1 }, (_, index) => index * scale.step);
  const hovered = hover === null || drag ? null : bars[hover];
  const highlightedAt = points.find((point) => point.id === highlighted)?.x;
  const marked = hover ?? (highlightedAt === undefined ? -1 : bars.findIndex((bar) => highlightedAt >= bar.from && highlightedAt <= bar.to));

  const localX = (event: PointerEvent<SVGRectElement>) => event.clientX - event.currentTarget.ownerSVGElement!.getBoundingClientRect().left;
  const down = (event: PointerEvent<SVGRectElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ start: localX(event), current: localX(event) });
  };
  const moveTo = (event: PointerEvent<SVGRectElement>) => {
    if (drag) setDrag({ ...drag, current: localX(event) });
    else if (event.pointerType === "mouse") setHover(indexAt(localX(event)));
  };
  const up = (event: PointerEvent<SVGRectElement>) => {
    if (!drag) return;
    const end = localX(event);
    setDrag(null);
    if (Math.abs(end - drag.start) >= DRAG_PX) {
      const a = timeAt(Math.min(drag.start, end));
      const b = timeAt(Math.max(drag.start, end));
      const middle = (a + b) / 2;
      onZoom(b - a >= MIN_SPAN_MS ? [a, b] : [middle - MIN_SPAN_MS / 2, middle + MIN_SPAN_MS / 2]);
      return;
    }
    const index = indexAt(end);
    if (index >= 0) setPicked(bars[index].from);
  };
  const pickByKey = (event: KeyboardEvent, bar: Bar) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setPicked(bar.from);
  };
  const copy = (bar: Bar) => {
    const causes = bar.kinds
      .filter((kind) => !hidden.includes(kind.kind))
      .sort((a, b) => b.written - a.written)
      .map((kind) => `${causeLabel(kind.kind)} ${compact.format(kind.written)}`)
      .join(", ");
    const text = `${summary(bar)}${causes ? ` (${causes})` : ""}\n${t("dash.report.chart.credit", { url: plugin.repository })}`;
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(
        () => setCopied({ from: bar.from, ok: true }),
        () => setCopied({ from: bar.from, ok: false }),
      );
  };
  const copyState = copied?.from === shown.from ? (copied.ok ? "copied" : "copyFailed") : "copy";
  const lanePoints = points.filter((point) => point.x >= from && point.x <= to);
  const laneMax = Math.max(1, ...rows.flatMap((row) => (row.time >= from && row.time <= to && Number.isFinite(row.entry.write) ? [row.entry.write as number] : [])));

  return (
    <div ref={wrapper} className="w-full">
      <div className="relative select-none" style={{ height: BARS_HEIGHT }}>
        <svg role="group" aria-label={t("dash.report.chart.barsLabel", { from: dateTime.format(from), to: dateTime.format(to) })} width={width} height={BARS_HEIGHT} className="block overflow-visible">
          <Markers boundaries={boundaries} recorded={recorded} domain={domain} xOf={xOf} top={BADGE_ROW} bottom={BARS_BOTTOM} hatch={`${hatch}bars`} badges />
          {bars.map((bar, index) =>
            bar === shown || index === marked ? (
              <rect key={bar.from} x={xOf(bar.from)} y={BARS_TOP - 16} width={xOf(bar.to) - xOf(bar.from)} height={BARS_BOTTOM - BARS_TOP + 36} fill={bar === shown ? "var(--primary)" : "var(--accent)"} fillOpacity={bar === shown ? 0.1 : 1} />
            ) : null,
          )}
          <text x={0} y={UNIT_Y} className="fill-muted-foreground text-micro">
            {scale.unit ? t("dash.report.chart.unit", { unit: scale.unit }) : t("dash.report.chart.tokens")}
          </text>
          {yTicks.map((tick) => (
            <g key={tick}>
              <line x1={LEFT} x2={LEFT + plotWidth} y1={yOf(tick)} y2={yOf(tick)} stroke="var(--border)" />
              <text x={LEFT - 8} y={yOf(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-micro tabular-nums">
                {scale.short(tick)}
              </text>
            </g>
          ))}
          {bars.map((bar) => {
            const x0 = xOf(bar.from) + 1.5;
            const width = Math.max(1, xOf(bar.to) - xOf(bar.from) - 3);
            const center = (xOf(bar.from) + xOf(bar.to)) / 2;
            const slot = xOf(bar.to) - xOf(bar.from);
            const height = bar.written > 0 ? Math.max(MIN_BAR_PX, BARS_BOTTOM - yOf(bar.written)) : 0;
            const parts = bar.kinds.filter((kind) => !hidden.includes(kind.kind) && kind.written > 0);
            let top = BARS_BOTTOM;
            const segments = parts.map((kind) => {
              const part = (kind.written / bar.written) * height;
              top -= part;
              const shape = SHAPES[kind.kind] ?? SHAPES.unknown;
              return (
                <g key={kind.kind}>
                  <rect x={x0} y={top} width={width} height={part} fill={`var(--cause-${kind.kind})`} stroke={part >= 6 ? "var(--card)" : "none"} />
                  {part >= MARK_MIN_PX && width >= MARK_MIN_PX && (
                    <path transform={`translate(${center},${top + part / 2})`} d={shape.path(3.5)} fill={shape.hollow ? "none" : "var(--card)"} stroke={shape.hollow ? "var(--card)" : "none"} strokeWidth={1.5} />
                  )}
                </g>
              );
            });
            const fullTop = bar.full > bar.written ? Math.min(top, Math.max(BARS_TOP, yOf(bar.full))) : top;
            const unrecorded = unrecordedBar(bar);
            const value = unrecorded ? "—" : scale.short(bar.written);
            const count = unrecorded ? "—" : number.format(bar.count);
            const quiet = unrecorded || bar.written === 0;
            const strong = bar === shown && "font-semibold";
            return (
              <g key={bar.from}>
                {segments}
                {fullTop < top && <rect x={x0} y={fullTop} width={width} height={top - fullTop} fill="none" stroke="var(--muted-foreground)" strokeDasharray="2 2" />}
                {slot >= value.length * MICRO_MONO_CHAR_PX && (
                  <text x={center} y={fullTop - 5} textAnchor="middle" className={cn("font-mono text-micro tabular-nums", quiet ? "fill-muted-foreground" : "fill-foreground", strong)}>
                    {value}
                  </text>
                )}
                {slot >= count.length * MICRO_MONO_CHAR_PX && (
                  <text x={center} y={BARS_BOTTOM + 14} textAnchor="middle" className={cn("font-mono text-micro tabular-nums", bar === shown ? "fill-foreground" : "fill-muted-foreground", strong)}>
                    {count}
                  </text>
                )}
              </g>
            );
          })}
          <line x1={LEFT} x2={LEFT + plotWidth} y1={BARS_BOTTOM} y2={BARS_BOTTOM} stroke="var(--input)" />
          <text x={LEFT - 8} y={BARS_BOTTOM + 14} textAnchor="end" className="fill-muted-foreground text-micro">
            {t("dash.report.causes.count")}
          </text>
          {timeAxis(from, to, plotWidth, language).map((tick) => (
            <g key={tick.at}>
              <line x1={xOf(tick.at)} x2={xOf(tick.at)} y1={BARS_BOTTOM} y2={BARS_BOTTOM + 3} stroke="var(--border)" />
              <text x={xOf(tick.at)} y={BARS_BOTTOM + 30} textAnchor="middle" className="fill-muted-foreground font-mono text-micro tabular-nums">
                {tick.text}
              </text>
            </g>
          ))}
          {drag && Math.abs(drag.current - drag.start) >= DRAG_PX && (
            <rect x={Math.max(LEFT, Math.min(drag.start, drag.current))} y={BARS_TOP} width={Math.min(Math.abs(drag.current - drag.start), plotWidth)} height={BARS_BOTTOM - BARS_TOP} fill="var(--primary)" fillOpacity={0.12} stroke="var(--primary)" strokeOpacity={0.5} />
          )}
          <rect
            x={LEFT}
            y={BADGE_ROW}
            width={plotWidth}
            height={BARS_HEIGHT - BADGE_ROW}
            fill="transparent"
            className="cursor-crosshair touch-pan-y"
            onPointerDown={down}
            onPointerMove={moveTo}
            onPointerUp={up}
            onPointerCancel={() => setDrag(null)}
            onPointerLeave={() => setHover(null)}
          />
          {bars.map((bar) => (
            <rect
              key={bar.from}
              role="button"
              tabIndex={0}
              aria-label={summary(bar)}
              aria-pressed={bar === shown}
              x={xOf(bar.from)}
              y={BARS_TOP - 16}
              width={xOf(bar.to) - xOf(bar.from)}
              height={BARS_BOTTOM - BARS_TOP + 36}
              fill="none"
              stroke="transparent"
              strokeWidth={2}
              pointerEvents="none"
              className="outline-hidden focus-visible:stroke-ring"
              onClick={() => setPicked(bar.from)}
              onKeyDown={(event) => pickByKey(event, bar)}
            />
          ))}
        </svg>
        {allHidden && (
          <p className="pointer-events-none absolute inset-x-0 grid place-items-center px-4 text-center text-body text-muted-foreground" style={{ top: BARS_TOP, height: BARS_BOTTOM - BARS_TOP }}>
            {t("dash.report.chart.allHidden")}
          </p>
        )}
        {hovered && (
          <div aria-hidden className="pointer-events-none absolute z-10 w-56 rounded-md border bg-popover p-2 text-caption text-popover-foreground shadow-card dark:shadow-none" style={{ left: xOf(hovered.to) + 232 <= width ? xOf(hovered.to) + 8 : Math.max(0, xOf(hovered.from) - 232), top: BARS_TOP }}>
            <div className="font-medium">{summary(hovered)}</div>
            {hovered.kinds
              .filter((kind) => !hidden.includes(kind.kind))
              .sort((a, b) => b.written - a.written)
              .map((kind) => (
                <div key={kind.kind} className="mt-0.5 flex items-center gap-1.5">
                  <CauseMark kind={kind.kind} />
                  {causeLabel(kind.kind)}
                  <span className="ml-auto font-mono text-muted-foreground tabular-nums">{compact.format(kind.written)}</span>
                </div>
              ))}
          </div>
        )}
      </div>
      <div className="mt-1 border-t pt-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="min-w-0 text-body font-medium break-keep select-text">{summary(shown)}</p>
          <Button size="sm" variant="outline" className="ml-auto" onClick={() => copy(shown)}>
            <span className="grid">
              {(["copy", "copied", "copyFailed"] as const).map((state) => (
                <span key={state} aria-hidden={state !== copyState} className={cn("col-start-1 row-start-1", state !== copyState && "invisible")}>
                  {t(`dash.report.chart.${state}`)}
                </span>
              ))}
            </span>
          </Button>
        </div>
        <ul className="mt-1 flex gap-x-4 overflow-x-auto text-caption whitespace-nowrap [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [scrollbar-width:none]">
          {[...shown.kinds]
            .sort((a, b) => b.written - a.written)
            .map((kind) => (
              <li key={kind.kind} className={cn("flex h-6 items-center gap-1.5 select-text", hidden.includes(kind.kind) && "text-muted-foreground line-through [&_svg]:opacity-40")}>
                <CauseMark kind={kind.kind} />
                {causeLabel(kind.kind)}
                <span className="font-mono tabular-nums">{compact.format(kind.written)}</span>
                <span className="text-muted-foreground">{t("dash.report.list.title", { count: kind.count })}</span>
              </li>
            ))}
        </ul>
        <Lane
          points={lanePoints}
          domain={[shown.from, shown.to]}
          yMax={laneMax}
          width={width}
          recorded={recorded}
          boundaries={boundaries}
          hatch={`${hatch}lane`}
          language={language}
          label={t("dash.report.chart.label", { count: lanePoints.filter((point) => point.x >= shown.from && point.x <= shown.to).length, from: dateTime.format(shown.from), to: dateTime.format(shown.to) })}
          selected={selected}
          highlighted={highlighted}
          onSelect={onSelect}
          onHover={onHover}
        />
      </div>
    </div>
  );
}

function Lane({
  points,
  domain,
  yMax,
  width,
  recorded,
  boundaries,
  hatch,
  language,
  label,
  selected,
  highlighted,
  onSelect,
  onHover,
}: {
  points: Point[];
  domain: [number, number];
  yMax: number;
  width: number;
  recorded: number | null;
  boundaries: Boundary[];
  hatch: string;
  language: string;
  label: string;
  selected: string | null;
  highlighted: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const [hover, setHover] = useState<Point | null>(null);
  const [from, to] = domain;
  const plotWidth = width - LEFT - RIGHT;
  const visible = points.filter((point) => point.x >= from && point.x <= to);
  const yStep = niceStep(yMax, 3);
  const top = Math.ceil(yMax / yStep) * yStep;
  const yTicks = Array.from({ length: Math.round(top / yStep) + 1 }, (_, index) => index * yStep);
  const xOf = (time: number) => LEFT + ((time - from) / (to - from)) * plotWidth;
  const yOf = (value: number) => LANE_BOTTOM - (value / top) * (LANE_BOTTOM - LANE_TOP);
  const compact = new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 1 });
  const nearest = (event: PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    let best: Point | null = null;
    let distance = HIT_PX;
    for (const point of visible) {
      const d = Math.hypot(xOf(point.x) - (event.clientX - box.left), yOf(point.y) - (event.clientY - box.top));
      if (d <= distance) {
        best = point;
        distance = d;
      }
    }
    return best;
  };
  const showHover = (point: Point | null) => {
    if (point?.id === hover?.id) return;
    setHover(point);
    onHover(point?.id ?? null);
  };
  const tip = hover ?? visible.find((point) => point.id === highlighted) ?? null;

  return (
    <div className="relative mt-2 select-none" style={{ height: LANE_HEIGHT }}>
      <svg role="img" aria-label={label} width={width} height={LANE_HEIGHT} className="block overflow-visible">
        <Markers boundaries={boundaries} recorded={recorded} domain={domain} xOf={xOf} top={LANE_TOP} bottom={LANE_BOTTOM} hatch={hatch} badges={false} />
        {yTicks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={LEFT + plotWidth} y1={yOf(tick)} y2={yOf(tick)} stroke="var(--border)" />
            <text x={LEFT - 8} y={yOf(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-micro tabular-nums">
              {compact.format(tick)}
            </text>
          </g>
        ))}
        {timeAxis(from, to, plotWidth, language).map((tick) => (
          <g key={tick.at}>
            <line x1={xOf(tick.at)} x2={xOf(tick.at)} y1={LANE_BOTTOM} y2={LANE_BOTTOM + 4} stroke="var(--border)" />
            <text x={xOf(tick.at)} y={LANE_BOTTOM + 18} textAnchor="middle" className="fill-muted-foreground font-mono text-micro tabular-nums">
              {tick.text}
            </text>
          </g>
        ))}
        <line x1={LEFT} x2={LEFT + plotWidth} y1={LANE_BOTTOM} y2={LANE_BOTTOM} stroke="var(--input)" />
        {visible.map((point) => {
          const shape = SHAPES[point.kind] ?? SHAPES.unknown;
          const isSelected = point.id === selected;
          return (
            <g key={point.id} transform={`translate(${xOf(point.x)},${yOf(point.y)})`}>
              {isSelected && <circle r={RADIUS + 5} fill="none" stroke="var(--foreground)" strokeWidth={1.5} />}
              {!isSelected && point.id === highlighted && <circle r={RADIUS + 4} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.5} />}
              <path d={shape.path(RADIUS)} fill={shape.hollow ? "var(--card)" : `var(--cause-${point.kind})`} stroke={`var(--cause-${point.kind})`} strokeWidth={shape.hollow ? 1.75 : 0.75} />
            </g>
          );
        })}
        <rect
          x={LEFT}
          y={LANE_TOP}
          width={plotWidth}
          height={LANE_BOTTOM - LANE_TOP}
          fill="transparent"
          className="touch-pan-y"
          onPointerMove={(event) => event.pointerType === "mouse" && showHover(nearest(event))}
          onPointerLeave={() => showHover(null)}
          onPointerUp={(event) => {
            const hit = nearest(event);
            if (hit) onSelect(hit.id);
          }}
        />
      </svg>
      {tip && (
        <div aria-hidden className="pointer-events-none absolute z-10 w-45 rounded-md border bg-popover p-2 text-caption text-popover-foreground shadow-card dark:shadow-none" style={{ left: Math.min(Math.max(xOf(tip.x) - 90, 0), width - 180), top: Math.max(0, yOf(tip.y) - 72) }}>
          {tip.title.split("\n").map((line, index) => (
            <div key={index} className={index === 0 ? "font-medium" : "font-mono text-muted-foreground"}>
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
