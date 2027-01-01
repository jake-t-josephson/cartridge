import type { CSSProperties, ReactNode } from "react";
import { cx } from "../../utils/cx";
import type { ChartElementProps } from "../chart-shell/chart-shell";
import { Arc } from "@visx/shape";
import { Group } from "@visx/group";
import { ChartFrame } from "../chart-frame/chart-frame";
import { known } from "../_utils/known";
import { chartColor, CHART_MUTED } from "../_utils/chart-colors";
import { useStrings } from "../../provider/ui-provider";

export interface DonutSlice {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps extends ChartElementProps {
  /** What to draw */
  data: DonutSlice[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** Shown in the middle. Defaults to the total. */
  center?: ReactNode;
  /** The words under the number in the middle */
  centerLabel?: string;
  /** Turns a value into words, such as "$2,140" */
  formatValue?: (v: number) => string;
  /** Slices after this many are added up as "Other". At most 8, one per chart colour. */
  maxSlices?: number;
  /** In px, and as wide. The list of parts goes beside it. */
  height?: number;
  /** The whole, when the slices only fill a part of it, such as a budget. The rest stays empty. */
  total?: number;
  /** Turn off when the slices are listed beside the chart already */
  showList?: boolean;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

const NO_MARGIN = { top: 0, right: 0, bottom: 0, left: 0 };

/** Biggest first, with the tail added up as "Other". Drops zero and negative values. */
export function donutSlices(
  data: DonutSlice[],
  maxSlices: number,
  otherLabel = "Other",
): DonutSlice[] {
  const sorted = data
    .filter((d) => (known(d.value) ?? 0) > 0)
    .sort((a, b) => b.value - a.value);
  if (sorted.length <= maxSlices + 1 && sorted.length <= 8) return sorted;
  const kept = sorted.length === maxSlices + 1 ? maxSlices - 1 : maxSlices;
  const rest = sorted.slice(kept).reduce((s, d) => s + d.value, 0);
  return [
    ...sorted.slice(0, kept),
    { label: otherLabel, value: rest, color: CHART_MUTED },
  ];
}

/**
 * Parts of a whole, at most eight. Every slice is listed with its value and share. To
 * compare sizes closely use `BarList`; for many parts use `Treemap`.
 *
 * @example
 * <DonutChart
 *   aria-label="Spending by category"
 *   data={[{ label: "Rent", value: 1850 }, { label: "Food", value: 940 }]}
 *   formatValue={(v) => `$${v}`}
 * />
 *
 * @example
 * <DonutChart
 *   aria-label="Spent of the budget"
 *   data={[{ label: "Rent", value: 1850 }, { label: "Food", value: 940 }]}
 *   total={4000}
 *   showList={false}
 *   height={120}
 *   center="70%"
 *   centerLabel="spent"
 * />
 */
export function DonutChart({
  data,
  "aria-label": label,
  isSensitive,
  center,
  centerLabel,
  formatValue = String,
  maxSlices = 6,
  height = 180,
  total: whole = 0,
  showList = true,
  className,
  style,
  ...props
}: DonutChartProps) {
  const strings = useStrings();
  const slices = donutSlices(data, Math.min(8, maxSlices), strings.otherLabel).map(
    (d, i) => ({
      ...d,
      color: d.color ?? chartColor(i),
    }),
  );
  const sum = slices.reduce((s, d) => s + d.value, 0);
  const total = Math.max(sum, whole);
  const radius = height / 2 - 1;

  return (
    <div
      {...props}
      className={cx("ct-donut", className)}
      data-sensitive={isSensitive || undefined}
      style={{ ...style, "--ct-donut-size": `${height}px` } as CSSProperties}
    >
      <div className="ct-donut__ring">
        <ChartFrame height={height} aria-label={label} margin={NO_MARGIN}>
          {() => {
            let angle = 0;
            return (
              <Group left={height / 2} top={height / 2}>
                {(sum === 0 || sum < total) && (
                  <Arc
                    startAngle={0}
                    endAngle={Math.PI * 2}
                    innerRadius={radius * 0.64}
                    outerRadius={radius}
                    className="ct-donut__track"
                  />
                )}
                {slices.map((d, i) => {
                  const startAngle = angle;
                  angle += (d.value / total) * Math.PI * 2;
                  return (
                    <Arc
                      key={i}
                      startAngle={startAngle}
                      endAngle={angle}
                      innerRadius={radius * 0.64}
                      outerRadius={radius}
                      fill={d.color}
                      className="ct-donut__arc"
                    />
                  );
                })}
              </Group>
            );
          }}
        </ChartFrame>
        <div className="ct-donut__center">
          <span className="ct-donut__total">{center ?? formatValue(sum)}</span>
          <span className="ct-donut__caption">{centerLabel ?? strings.totalLabel}</span>
        </div>
      </div>
      {showList && (
        <ul className="ct-donut__list">
          {slices.map((d, i) => (
            <li key={i} className="ct-donut__item">
              <span
                className="ct-donut__swatch"
                style={{ "--ct-swatch": d.color } as CSSProperties}
              />
              <span className="ct-donut__label">{d.label}</span>
              <span className="ct-donut__value">{formatValue(d.value)}</span>
              <span className="ct-donut__share">{share(d.value / total)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const share = (v: number) => (v < 0.01 ? "<1%" : `${Math.round(v * 100)}%`);
