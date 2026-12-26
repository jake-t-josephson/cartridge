import type { CSSProperties, ReactNode } from "react";
import { Arc } from "@visx/shape";
import { Group } from "@visx/group";
import { ChartFrame } from "../chart-frame/chart-frame";
import { chartColor, CHART_MUTED } from "../_utils/chart-colors";

export interface DonutSlice {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  data: DonutSlice[];
  /** Names the chart for screen readers */
  label: string;
  /** Shown in the middle. Defaults to the total. */
  center?: ReactNode;
  centerLabel?: string;
  formatValue?: (v: number) => string;
  /** Slices after this many are added up as "Other". At most 8, one per chart colour. */
  maxSlices?: number;
  size?: number;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

const NO_MARGIN = { top: 0, right: 0, bottom: 0, left: 0 };

/** Biggest first, with the tail added up as "Other". Drops zero and negative values. */
export function donutSlices(data: DonutSlice[], maxSlices: number): DonutSlice[] {
  const sorted = data.filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  if (sorted.length <= maxSlices + 1 && sorted.length <= 8) return sorted;
  const rest = sorted.slice(maxSlices).reduce((s, d) => s + d.value, 0);
  return [
    ...sorted.slice(0, maxSlices),
    { label: "Other", value: rest, color: CHART_MUTED },
  ];
}

/**
 * Parts of a whole, at most eight. Every slice is listed with its value and share. To
 * compare sizes closely use `BarList`; for many parts use `Treemap`.
 *
 * @example
 * <DonutChart
 *   label="Spending by category"
 *   data={[{ label: "Rent", value: 1850 }, { label: "Food", value: 940 }]}
 *   formatValue={(v) => `$${v}`}
 * />
 */
export function DonutChart({
  data,
  label,
  isSensitive,
  center,
  centerLabel = "Total",
  formatValue = String,
  maxSlices = 6,
  size = 180,
}: DonutChartProps) {
  const slices = donutSlices(data, Math.min(8, maxSlices)).map((d, i) => ({
    ...d,
    color: d.color ?? chartColor(i),
  }));
  const total = slices.reduce((s, d) => s + d.value, 0);
  const radius = size / 2;
  let angle = 0;

  return (
    <div
      className="ct-donut"
      data-sensitive={isSensitive || undefined}
      style={{ "--ct-donut-size": `${size}px` } as CSSProperties}
    >
      <div className="ct-donut__ring">
        <ChartFrame height={size} label={label} margin={NO_MARGIN}>
          {() => (
            <Group left={radius} top={radius}>
              {total === 0 && (
                <Arc
                  startAngle={0}
                  endAngle={Math.PI * 2}
                  innerRadius={radius * 0.64}
                  outerRadius={radius}
                  fill={CHART_MUTED}
                />
              )}
              {slices.map((d) => {
                const startAngle = angle;
                angle += (d.value / total) * Math.PI * 2;
                return (
                  <Arc
                    key={d.label}
                    startAngle={startAngle}
                    endAngle={angle}
                    padAngle={slices.length > 1 ? 0.025 : 0}
                    cornerRadius={3}
                    innerRadius={radius * 0.64}
                    outerRadius={radius}
                    fill={d.color}
                  />
                );
              })}
            </Group>
          )}
        </ChartFrame>
        <div className="ct-donut__center">
          <span className="ct-donut__total">{center ?? formatValue(total)}</span>
          <span className="ct-donut__caption">{centerLabel}</span>
        </div>
      </div>
      <ul className="ct-donut__list">
        {slices.map((d) => (
          <li key={d.label} className="ct-donut__item">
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
    </div>
  );
}

const share = (v: number) => (v < 0.01 ? "<1%" : `${Math.round(v * 100)}%`);
