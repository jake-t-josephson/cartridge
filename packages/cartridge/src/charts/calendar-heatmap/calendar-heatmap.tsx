import type { CSSProperties } from "react";
import { Button, useLocale } from "react-aria-components";
import { monthGrid } from "../_utils/month-grid";

export interface CalendarHeatmapProps {
  /** "YYYY-MM" */
  month: string;
  /** Amount per "YYYY-MM-DD". Missing days are blank. */
  data: Record<string, number>;
  /** Names the chart for screen readers */
  "aria-label": string;
  /** A chart colour, such as `var(--ct-chart-2)` */
  color?: string;
  /** Turns a value into words, such as "$2,140" */
  formatValue?: (v: number) => string;
  /** The amount that gets the strongest shade. Defaults to the month's biggest. */
  maxValue?: number;
  /** "YYYY-MM-DD" to outline */
  today?: string;
  /** Prints each amount under its day. Turn off when the shade says enough. */
  showValue?: boolean;
  /** Makes days with an amount pressable, to open what is behind it. Gets "YYYY-MM-DD". */
  onAction?: (date: string) => void;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

const A_WEEK = Array.from({ length: 7 }, (_, n) => new Date(2027, 0, 10 + n));

const dayName = (date: string, locale: string) =>
  new Date(`${date}T00:00`).toLocaleDateString(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

/**
 * One month, darker on bigger days. With `onAction` those days are keys to press. For a
 * trend across months use `LineChart`; to pick a date use `Calendar`.
 *
 * @example
 * <CalendarHeatmap
 *   aria-label="Spending by day in December"
 *   month="2026-12"
 *   data={{ "2026-12-01": 1850, "2026-12-04": 62 }}
 *   formatValue={(v) => `$${v}`}
 * />
 *
 * @example
 * <CalendarHeatmap
 *   aria-label="Sets by day in December"
 *   month="2026-12"
 *   data={{ "2026-12-01": 12, "2026-12-04": 18 }}
 *   formatValue={(v) => `${v} sets`}
 *   showValue={false}
 *   onAction={(date) => console.log(date)}
 * />
 */
export function CalendarHeatmap({
  month,
  data,
  "aria-label": label,
  isSensitive,
  color = "var(--ct-chart-1)",
  formatValue = String,
  maxValue,
  today,
  showValue = true,
  onAction,
}: CalendarHeatmapProps) {
  const { locale } = useLocale();
  const weeks = monthGrid(month);
  const biggest =
    maxValue ?? Math.max(0, ...weeks.flat().map((d) => (d ? (data[d] ?? 0) : 0)));

  return (
    <table
      className="ct-calendar-heatmap"
      data-sensitive={isSensitive || undefined}
      style={{ "--ct-swatch": color } as CSSProperties}
    >
      <caption className="ct-visually-hidden">{label}</caption>
      <thead>
        <tr>
          {A_WEEK.map((date) => date.toLocaleDateString(locale, { weekday: "long" })).map(
            (d) => (
              <th key={d} scope="col" abbr={d}>
                {d.slice(0, 3)}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, w) => (
          <tr key={w}>
            {week.map((date, i) => {
              if (!date) return <td key={i} data-outside="" />;
              const value = data[date];
              const strength =
                biggest > 0
                  ? Math.sqrt(Math.min(1, Math.max(0, value ?? 0) / biggest))
                  : 0;
              const cell = {
                className: "ct-calendar-heatmap__cell",
                style: {
                  "--ct-strength": `${Math.round(15 + strength * 40)}%`,
                } as CSSProperties,
                children: (
                  <>
                    <span className="ct-calendar-heatmap__day">
                      {Number(date.slice(8))}
                    </span>
                    {showValue && (
                      <span className="ct-calendar-heatmap__value">
                        {value ? formatValue(value) : ""}
                      </span>
                    )}
                  </>
                ),
              };
              return (
                <td
                  key={i}
                  data-today={date === today ? "" : undefined}
                  data-filled={value ? "" : undefined}
                >
                  {value && onAction ? (
                    <Button
                      {...cell}
                      aria-label={`${dayName(date, locale)}, ${formatValue(value)}`}
                      onPress={() => onAction(date)}
                    />
                  ) : (
                    <div {...cell} />
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
