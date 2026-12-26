import type { CSSProperties } from "react";
import { monthGrid } from "../_utils/month-grid";

export interface CalendarHeatmapProps {
  /** "YYYY-MM" */
  month: string;
  /** Amount per "YYYY-MM-DD". Missing days are blank. */
  values: Record<string, number>;
  /** Names the chart for screen readers */
  label: string;
  color?: string;
  formatValue?: (v: number) => string;
  /** The amount that gets the strongest shade. Defaults to the month's biggest. */
  max?: number;
  /** "YYYY-MM-DD" to outline */
  today?: string;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/**
 * One month, darker on bigger days, with each amount printed. For a trend across months
 * use `LineChart`.
 *
 * @example
 * <CalendarHeatmap
 *   label="Spending by day in December"
 *   month="2026-12"
 *   values={{ "2026-12-01": 1850, "2026-12-04": 62 }}
 *   formatValue={(v) => `$${v}`}
 * />
 */
export function CalendarHeatmap({
  month,
  values,
  label,
  isSensitive,
  color = "var(--ct-chart-1)",
  formatValue = String,
  max,
  today,
}: CalendarHeatmapProps) {
  const weeks = monthGrid(month);
  const biggest =
    max ?? Math.max(0, ...weeks.flat().map((d) => (d ? (values[d] ?? 0) : 0)));

  return (
    <table
      className="ct-calendar-heatmap"
      data-sensitive={isSensitive || undefined}
      style={{ "--ct-swatch": color } as CSSProperties}
    >
      <caption className="ct-visually-hidden">{label}</caption>
      <thead>
        <tr>
          {WEEKDAYS.map((d) => (
            <th key={d} scope="col" abbr={d}>
              {d.slice(0, 3)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, w) => (
          <tr key={w}>
            {week.map((date, i) => {
              if (!date) return <td key={i} data-outside="" />;
              const value = values[date];
              const strength =
                biggest > 0
                  ? Math.sqrt(Math.min(1, Math.max(0, value ?? 0) / biggest))
                  : 0;
              return (
                <td
                  key={i}
                  data-today={date === today ? "" : undefined}
                  style={
                    {
                      "--ct-strength": `${strength > 0 ? Math.round(8 + strength * 27) : 0}%`,
                    } as CSSProperties
                  }
                >
                  <span className="ct-calendar-heatmap__day">
                    {Number(date.slice(8))}
                  </span>
                  <span className="ct-calendar-heatmap__value">
                    {value ? formatValue(value) : ""}
                  </span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
