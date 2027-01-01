import type { ComponentProps, CSSProperties } from "react";
import { cx } from "../../utils/cx";
import { strengthOf } from "../_utils/strength";
import { known } from "../_utils/known";

export interface HeatmapProps<D> extends Omit<ComponentProps<"table">, "children"> {
  /** One item for each box. Boxes without one stay blank. */
  data: D[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** The column it's in, such as "Monday". Columns keep the order of the data. */
  x: (d: D) => string;
  /** The row it's in, such as "Morning". Rows keep the order of the data. */
  y: (d: D) => string;
  /** The amount */
  amount: (d: D) => number | null;
  /** A chart colour, such as `var(--ct-chart-2)` */
  color?: string;
  /** The amount that gets the strongest shade. Defaults to the biggest one. */
  maxValue?: number;
  /** Turns a value into words, such as "$2,140" */
  formatValue?: (v: number) => string;
  /** Prints each amount in its box. Turn off when the shade says enough. */
  showValue?: boolean;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

/**
 * Two lists against each other, darker where there is more, such as spending by day and hour. For
 * the days of one month use `CalendarHeatmap`; for exact amounts use `Table`.
 *
 * @example
 * <Heatmap
 *   aria-label="Workouts by day and time"
 *   data={[
 *     { day: "Mon", time: "Morning", count: 4 },
 *     { day: "Tue", time: "Morning", count: 1 },
 *     { day: "Mon", time: "Evening", count: 2 },
 *     { day: "Tue", time: "Evening", count: 7 },
 *   ]}
 *   x={(d) => d.day}
 *   y={(d) => d.time}
 *   amount={(d) => d.count}
 * />
 */
export function Heatmap<D>({
  data,
  "aria-label": label,
  x,
  y,
  amount,
  color = "var(--ct-chart-1)",
  maxValue,
  formatValue = String,
  showValue = true,
  isSensitive,
  className,
  style,
  ...props
}: HeatmapProps<D>) {
  const columns = [...new Set(data.map(x))];
  const rows = [...new Set(data.map(y))];
  const amounts = new Map(data.map((d) => [`${y(d)}\n${x(d)}`, known(amount(d))]));
  const biggest = maxValue ?? Math.max(0, ...[...amounts.values()].map((v) => v ?? 0));

  return (
    <div className="ct-heatmap" data-sensitive={isSensitive || undefined}>
      <table
        {...props}
        className={cx("ct-heatmap__table", className)}
        style={{ ...style, "--ct-swatch": color } as CSSProperties}
      >
        <caption className="ct-visually-hidden">{label}</caption>
        <thead>
          <tr>
            <td />
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row}>
              <th scope="row">{row}</th>
              {columns.map((column) => {
                const found = amounts.get(`${row}\n${column}`) ?? null;
                const words = found === null ? "" : formatValue(found);
                return (
                  <td
                    key={column}
                    className="ct-heatmap__cell"
                    data-filled={found ? "" : undefined}
                    title={showValue ? undefined : words}
                    style={
                      { "--ct-strength": strengthOf(found, biggest) } as CSSProperties
                    }
                  >
                    <span className={showValue ? undefined : "ct-visually-hidden"}>
                      {words}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
