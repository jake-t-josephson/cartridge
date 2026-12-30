import type { ComponentProps, CSSProperties } from "react";
import { Button, useLocale } from "react-aria-components";
import { cx } from "../../utils/cx";
import { known } from "../_utils/known";
import { monthGrid } from "../_utils/month-grid";
import { weekDays, weekStart, type WeekDay } from "../_utils/week";

export interface CalendarHeatmapProps extends Omit<ComponentProps<"table">, "children"> {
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
  /** The first day of the week. Defaults to the language's own, as in `Calendar`. */
  firstDayOfWeek?: WeekDay;
  /** Prints each amount under its day. Turn off when the shade says enough. */
  showValue?: boolean;
  /** Makes days with an amount pressable, to open what is behind it. Gets "YYYY-MM-DD". */
  onAction?: (date: string) => void;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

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
  firstDayOfWeek,
  className,
  style,
  ...props
}: CalendarHeatmapProps) {
  const { locale } = useLocale();
  const start = weekStart(locale, firstDayOfWeek);
  const weeks = monthGrid(month, start);
  const amountOn = (date: string) => known(data[date]) ?? 0;
  const biggest =
    maxValue ?? Math.max(0, ...weeks.flat().map((d) => (d ? amountOn(d) : 0)));

  return (
    <table
      {...props}
      className={cx("ct-calendar-heatmap", className)}
      data-sensitive={isSensitive || undefined}
      style={{ ...style, "--ct-swatch": color } as CSSProperties}
    >
      <caption className="ct-visually-hidden">{label}</caption>
      <thead>
        <tr>
          {weekDays(locale, start).map(({ long, short }) => (
            <th key={long} scope="col" abbr={long}>
              {short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, w) => (
          <tr key={w}>
            {week.map((date, i) => {
              if (!date) return <td key={i} data-outside="" />;
              const value = amountOn(date);
              const strength =
                biggest > 0 ? Math.sqrt(Math.min(1, Math.max(0, value) / biggest)) : 0;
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
                    {!showValue && !onAction && value !== 0 && (
                      <span className="ct-visually-hidden"> {formatValue(value)}</span>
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
