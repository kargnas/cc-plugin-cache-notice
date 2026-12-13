import { useTranslation } from "react-i18next";
import { cn } from "./ui";

export type HourCell = { from: number; to: number; count: number; written: number; whole: boolean; recorded: boolean } | null;
export type HourDay = { start: number; cells: HourCell[]; count: number; written: number; change: number | null };

export const UNRECORDED ="bg-[repeating-linear-gradient(135deg,var(--input)_0_1.5px,transparent_1.5px_5px)]";
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

export function HourGrid({ days, max, language, zoom, onPick }: { days: HourDay[]; max: number; language: string; zoom: [number, number] | null; onPick: (range: [number, number]) => void }) {
  const { t } = useTranslation();
  const compact = new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0 });
  const change = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" });
  const dayFormat = new Intl.DateTimeFormat(language, { month: "short", day: "numeric", weekday: "short" });
  const hourFormat = new Intl.DateTimeFormat(language, { month: "short", day: "numeric", hour: "numeric" });
  const shade = (written: number) => `color-mix(in oklab, var(--primary) ${Math.round(14 + (written / Math.max(1, max)) * 86)}%, var(--card))`;

  return (
    <>
      <div className="relative overflow-x-auto overscroll-x-contain">
        <table aria-label={t("dash.report.hours.label")} className="w-full min-w-[31rem] table-fixed border-separate border-spacing-0.5 text-caption">
          <colgroup>
            <col className="w-[6rem]" />
            {HOURS.map((hour) => (
              <col key={hour} />
            ))}
            <col className="w-[4rem]" />
            <col className="w-[5rem]" />
          </colgroup>
          <thead>
            <tr className="text-micro text-muted-foreground">
              <th scope="col" />
              {HOURS.map((hour) => (
                <th key={hour} scope="col" className="text-left font-mono font-normal whitespace-nowrap tabular-nums">
                  {hour % 6 === 0 ? hour : ""}
                </th>
              ))}
              <th scope="col" className="text-right font-medium">
                {t("dash.report.list.written")}
              </th>
              <th scope="col" className="pl-3 text-right font-medium">
                {t("dash.report.hours.change")}
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.start}>
                <th scope="row" className="pr-2 text-left font-normal whitespace-nowrap">
                  {dayFormat.format(day.start)}
                </th>
                {day.cells.map((cell, hour) => {
                  if (!cell) return <td key={hour} />;
                  const time = hourFormat.format(cell.from);
                  const label = cell.recorded ? t("dash.report.hours.cell", { count: cell.count, time, written: compact.format(cell.written) }) : t("dash.report.hours.unrecorded", { time });
                  const picked = zoom !== null && zoom[0] === cell.from && zoom[1] === cell.to;
                  return (
                    <td key={hour} className="p-0">
                      <button
                        type="button"
                        aria-label={label}
                        aria-pressed={picked}
                        title={label}
                        onClick={() => onPick([cell.from, cell.to])}
                        style={cell.recorded && cell.written > 0 ? { background: shade(cell.written) } : undefined}
                        className={cn(
                          "block h-5 w-full rounded-sm outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50 forced-colors:border",
                          !cell.recorded ? UNRECORDED : cell.written === 0 && "bg-foreground/6",
                          picked && "ring-2 ring-foreground ring-offset-1 ring-offset-card",
                        )}
                      />
                    </td>
                  );
                })}
                <td className="text-right font-mono tabular-nums">{day.cells.some((cell) => cell?.recorded) ? compact.format(day.written) : <span className="text-muted-foreground">—</span>}</td>
                <td className="text-right font-mono tabular-nums">
                  {day.change === null ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <span aria-label={t("dash.report.hours.changeLabel", { change: change.format(day.change) })} className={day.change < 0 ? "text-live" : day.change > 0 ? "text-warning" : undefined}>
                      {day.change < 0 ? "▼" : day.change > 0 ? "▲" : ""}
                      {percent.format(Math.abs(day.change))}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-caption text-muted-foreground">
        <span className="flex items-center gap-1.5 font-mono tabular-nums" aria-hidden>
          0
          {[0, 0.25, 0.5, 0.75, 1].map((part) => (
            <span key={part} className="h-2.5 w-4 rounded-sm" style={{ background: shade(part * Math.max(1, max)) }} />
          ))}
          {compact.format(max)}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className={cn("h-2.5 w-4 rounded-sm", UNRECORDED)} />
          {t("dash.report.hours.none")}
        </span>
        <span>{t("dash.report.hours.help")}</span>
      </div>
    </>
  );
}
