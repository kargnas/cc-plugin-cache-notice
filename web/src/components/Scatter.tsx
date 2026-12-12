import { useId, useLayoutEffect, useRef, useState, type PointerEvent } from "react";

export type Point = { id: string; x: number; y: number; kind: string; title: string };
export type Step = { from: number; counted: number; to: number; value: number | null; text: string; change: number | null; changeText: string; title: string };
export type Boundary = { id: string; at: number; number: number; on: boolean };

const HEIGHT = 240;
const STRIP = 64;
const STRIP_TOP = 18;
const STRIP_BASE = 56;
const BADGE_GAP_PX = 14;
const MARGIN = { top: 12, right: 12, bottom: 28, left: 52 };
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

function timeTicks(from: number, to: number, width: number) {
  const step = TIME_STEPS.find((candidate) => (to - from) / candidate <= Math.max(2, width / 90)) ?? DAY;
  const ticks: number[] = [];
  const start = new Date(from);
  if (step >= DAY) {
    for (let day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1); day.getTime() <= to; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) ticks.push(day.getTime());
    return { step, ticks };
  }
  const midnight = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  for (let tick = midnight + Math.ceil((from - midnight) / step) * step; tick <= to; tick += step) ticks.push(tick);
  return { step, ticks };
}

export function Scatter({
  points,
  domain,
  language,
  selected,
  highlighted,
  label,
  onZoom,
  onSelect,
  onHover,
  steps,
  boundaries = [],
  recorded = null,
  unrecordedLabel = "",
}: {
  points: Point[];
  domain: [number, number];
  language: string;
  selected: string | null;
  highlighted: string | null;
  label: string;
  onZoom: (range: [number, number]) => void;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  steps?: Step[];
  boundaries?: Boundary[];
  recorded?: number | null;
  unrecordedLabel?: string;
}) {
  const hatch = `hatch${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const wrapper = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState<{ start: number; current: number } | null>(null);
  const [hover, setHover] = useState<Point | null>(null);

  useLayoutEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    setWidth(Math.max(240, element.clientWidth));
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.floor(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const [from, to] = domain;
  const plotWidth = width - MARGIN.left - MARGIN.right;
  const strip = steps ? STRIP : 0;
  const top = MARGIN.top + strip;
  const height = HEIGHT + strip;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const visible = points.filter((point) => point.x >= from && point.x <= to);
  const maxY = Math.max(1, ...visible.map((point) => point.y));
  const yStep = niceStep(maxY, 4);
  const yMax = Math.ceil(maxY / yStep) * yStep;
  const yTicks = Array.from({ length: Math.round(yMax / yStep) + 1 }, (_, index) => index * yStep);
  const xOf = (time: number) => MARGIN.left + ((time - from) / (to - from)) * plotWidth;
  const yOf = (value: number) => top + plotHeight - (value / yMax) * plotHeight;
  const timeAt = (px: number) => from + ((Math.min(Math.max(px, MARGIN.left), MARGIN.left + plotWidth) - MARGIN.left) / plotWidth) * (to - from);
  const { step, ticks } = timeTicks(from, to, plotWidth);
  const compact = new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 1 });
  const span = to - from;
  const timeLabel = (tick: number) => {
    const date = new Date(tick);
    const atMidnight = date.getHours() === 0 && date.getMinutes() === 0;
    if (step >= DAY || (atMidnight && span <= 2 * DAY)) return new Intl.DateTimeFormat(language, { month: "short", day: "numeric" }).format(date);
    if (span > 2 * DAY) return new Intl.DateTimeFormat(language, { weekday: "short", hour: "numeric" }).format(date);
    return new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" }).format(date);
  };

  const localX = (event: PointerEvent) => event.clientX - (event.currentTarget as SVGElement).getBoundingClientRect().left;
  const localY = (event: PointerEvent) => event.clientY - (event.currentTarget as SVGElement).getBoundingClientRect().top;
  const nearest = (x: number, y: number) => {
    let best: Point | null = null;
    let distance = HIT_PX;
    for (const point of visible) {
      const d = Math.hypot(xOf(point.x) - x, yOf(point.y) - y);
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

  const down = (event: PointerEvent<SVGRectElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ start: localX(event), current: localX(event) });
  };
  const moveTo = (event: PointerEvent<SVGRectElement>) => {
    if (drag) setDrag({ ...drag, current: localX(event) });
    else if (event.pointerType === "mouse") showHover(nearest(localX(event), localY(event)));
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
    const hit = nearest(end, localY(event));
    if (hit) {
      onSelect(hit.id);
      return;
    }
    if (span / 2 < MIN_SPAN_MS) return;
    const center = timeAt(end);
    const half = span / 4;
    const start = Math.min(Math.max(center - half, from), to - 2 * half);
    onZoom([start, start + 2 * half]);
  };

  const tip = hover ?? visible.find((point) => point.id === highlighted) ?? null;
  const tooltipLeft = tip ? Math.min(Math.max(xOf(tip.x) - 90, 0), width - 180) : 0;

  return (
    <div ref={wrapper} className="relative w-full select-none" style={{ height }}>
      {width > 0 && <svg role="img" aria-label={label} width={width} height={height} className="block overflow-visible">
        {steps && <StepStrip steps={steps} boundaries={boundaries} recorded={recorded} unrecordedLabel={unrecordedLabel} domain={domain} xOf={xOf} left={MARGIN.left} right={MARGIN.left + plotWidth} bottom={top + plotHeight} hatch={hatch} />}
        {yTicks.map((tick) => (
          <g key={tick}>
            <line x1={MARGIN.left} x2={MARGIN.left + plotWidth} y1={yOf(tick)} y2={yOf(tick)} stroke="var(--border)" />
            <text x={MARGIN.left - 8} y={yOf(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-micro tabular-nums">
              {compact.format(tick)}
            </text>
          </g>
        ))}
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={xOf(tick)} x2={xOf(tick)} y1={top + plotHeight} y2={top + plotHeight + 4} stroke="var(--border)" />
            <text x={xOf(tick)} y={top + plotHeight + 18} textAnchor="middle" className="fill-muted-foreground font-mono text-micro tabular-nums">
              {timeLabel(tick)}
            </text>
          </g>
        ))}
        <line x1={MARGIN.left} x2={MARGIN.left + plotWidth} y1={top + plotHeight} y2={top + plotHeight} stroke="var(--input)" />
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
        {drag && Math.abs(drag.current - drag.start) >= DRAG_PX && (
          <rect x={Math.max(MARGIN.left, Math.min(drag.start, drag.current))} y={top} width={Math.min(Math.abs(drag.current - drag.start), plotWidth)} height={plotHeight} fill="var(--primary)" fillOpacity={0.12} stroke="var(--primary)" strokeOpacity={0.5} />
        )}
        <rect
          x={MARGIN.left}
          y={top}
          width={plotWidth}
          height={plotHeight}
          fill="transparent"
          className="cursor-crosshair touch-pan-y"
          onPointerDown={down}
          onPointerMove={moveTo}
          onPointerUp={up}
          onPointerCancel={() => setDrag(null)}
          onPointerLeave={() => showHover(null)}
        />
      </svg>}
      {tip && (
        <div aria-hidden className="pointer-events-none absolute z-10 w-45 rounded-md border bg-popover p-2 text-caption text-popover-foreground shadow-card dark:shadow-none" style={{ left: tooltipLeft, top: Math.max(0, yOf(tip.y) - 72) }}>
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

function StepStrip({ steps, boundaries, recorded, unrecordedLabel, domain: [from, to], xOf, left, right, bottom, hatch }: { steps: Step[]; boundaries: Boundary[]; recorded: number | null; unrecordedLabel: string; domain: [number, number]; xOf: (time: number) => number; left: number; right: number; bottom: number; hatch: string }) {
  const stepMax = Math.max(0, ...steps.map((step) => step.value ?? 0)) * 1.5 || 1;
  const yStep = (value: number) => STRIP_BASE - (value / stepMax) * (STRIP_BASE - STRIP_TOP);
  const unrecordedTo = recorded === null ? from : Math.min(Math.max(recorded, from), to);
  const shown = boundaries.filter((boundary) => boundary.at > from && boundary.at < to);
  const badges: { x: number; numbers: number[] }[] = [];
  for (const boundary of shown) {
    const x = xOf(boundary.at);
    const last = badges.at(-1);
    if (last && x - last.x < BADGE_GAP_PX) last.numbers.push(boundary.number);
    else badges.push({ x, numbers: [boundary.number] });
  }
  return (
    <g>
      <defs>
        <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--input)" strokeWidth="1.5" />
        </pattern>
      </defs>
      {unrecordedTo > from && (
        <g>
          <rect x={xOf(from)} y={STRIP_TOP - 4} width={xOf(unrecordedTo) - xOf(from)} height={bottom - STRIP_TOP + 4} fill={`url(#${hatch})`}>
            <title>{unrecordedLabel}</title>
          </rect>
          {xOf(unrecordedTo) - xOf(from) >= 96 && (
            <text x={(xOf(from) + xOf(unrecordedTo)) / 2} y={(STRIP_TOP + STRIP_BASE) / 2} dy="0.32em" textAnchor="middle" className="fill-muted-foreground text-micro">
              {unrecordedLabel}
            </text>
          )}
        </g>
      )}
      <line x1={left} x2={right} y1={STRIP_BASE} y2={STRIP_BASE} stroke="var(--border)" />
      {steps.map((step, index) => {
        if (step.value === null) return null;
        const x0 = xOf(Math.max(step.counted, from));
        const x1 = xOf(Math.min(step.to, to));
        const y = yStep(step.value);
        const before = steps[index - 1];
        return (
          <g key={step.from}>
            <rect x={x0} y={y} width={x1 - x0} height={STRIP_BASE - y} fill="var(--primary)" fillOpacity={0.1} />
            <line x1={x0} x2={x1} y1={y} y2={y} stroke="var(--primary)" strokeWidth={2} />
            {before?.value != null && <line x1={x0} x2={x0} y1={yStep(before.value)} y2={y} stroke="var(--primary)" strokeWidth={1.25} />}
            {x1 - x0 >= 56 && (
              <text x={(x0 + x1) / 2} y={y - 5} textAnchor="middle" className="fill-foreground font-mono text-micro tabular-nums">
                {step.text}
                {x1 - x0 >= 104 && step.change !== null && <tspan className={step.change < 0 ? "fill-live" : "fill-warning"}>{` ${step.changeText}`}</tspan>}
              </text>
            )}
            <rect x={x0} y={STRIP_TOP - 4} width={x1 - x0} height={STRIP_BASE - STRIP_TOP + 4} fill="transparent">
              <title>{step.title}</title>
            </rect>
          </g>
        );
      })}
      {shown.map((boundary) => (
        <line key={boundary.id} x1={xOf(boundary.at)} x2={xOf(boundary.at)} y1={STRIP_TOP - 4} y2={bottom} stroke="var(--muted-foreground)" strokeDasharray={boundary.on ? "4 3" : "1 4"} strokeOpacity={boundary.on ? 0.8 : 0.4} pointerEvents="none" />
      ))}
      {badges.map((badge) => (
        <text key={badge.x} x={badge.x} y={8} dy="0.32em" textAnchor="middle" className="fill-muted-foreground font-mono text-micro tabular-nums">
          {badge.numbers.join("·")}
        </text>
      ))}
    </g>
  );
}
