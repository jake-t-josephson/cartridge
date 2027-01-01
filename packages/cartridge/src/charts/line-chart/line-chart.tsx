import { useId, type CSSProperties } from "react";
import { useLocale } from "react-aria-components";
import { LinePath, AreaClosed } from "@visx/shape";
import { scaleTime, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { curveMonotoneX } from "@visx/curve";
import type { ChartSpace } from "../chart-frame/chart-frame";
import { ChartShell, type ChartElementProps } from "../chart-shell/chart-shell";
import { CHART_GRID, CHART_AXIS } from "../_utils/chart-colors";
import { axisMargin } from "../_utils/margin";
import { nearestIndex } from "../_utils/scales";
import { resolveSeries, type ChartSeries, type ColoredSeries } from "../_utils/series";

export interface LineChartProps<D> extends ChartElementProps {
  /** What to draw */
  data: D[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** The moment, as a Date */
  x: (d: D) => Date;
  /** The value, when there is one series */
  y?: ChartSeries<D>["y"];
  /** Several lines. Replaces `y`. */
  series?: ChartSeries<D>[];
  /** Tint under the lines that are not dashed */
  showArea?: boolean;
  /** Turn off for a headline chart whose numbers are written beside it */
  showAxes?: boolean;
  /** Fits the scale to the values instead of starting at zero, so a big balance that moves a little still shows it */
  isZoomed?: boolean;
  /** In pixels. The width follows the space there is. */
  height?: number;
  /** The words on the axis below, such as "Jan" */
  formatX?: (v: Date) => string;
  /** The words on the axis at the side, such as "$2k" */
  formatY?: (v: number) => string;
  /** Exact value in the readout. Defaults to `formatY`, which is often rounded for the axis. */
  formatValue?: (v: number) => string;
  /** Date in the readout. Defaults to `formatX`. */
  formatTitle?: (v: Date) => string;
  /** About how many marks the axis at the side has */
  numTicksY?: number;
  /** About how many marks the axis below has */
  numTicksX?: number;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

/**
 * How amounts change over time. Point at it, or use the arrow keys, to read every line at
 * once. For totals per month use `BarChart`; for a tiny trend beside a number use `Sparkline`.
 *
 * @example
 * <LineChart
 *   aria-label="Spending so far"
 *   data={[{ day: "2026-12-01", now: 40, before: 55 }, { day: "2026-12-02", now: 90, before: 80 }]}
 *   x={(d) => new Date(`${d.day}T00:00`)}
 *   series={[
 *     { key: "now", label: "This month", y: (d) => d.now },
 *     { key: "before", label: "Last month", y: (d) => d.before, isDashed: true },
 *   ]}
 *   showArea
 * />
 *
 * @example
 * <LineChart
 *   aria-label="Spending against the budget"
 *   showAxes={false}
 *   height={160}
 *   data={[{ day: 1, spent: 40, pace: 30 }, { day: 2, spent: 50, pace: 60 }, { day: 3, spent: null, pace: 90 }]}
 *   x={(d) => new Date(2026, 11, d.day)}
 *   series={[
 *     {
 *       key: "spent",
 *       label: "Spent",
 *       y: (d) => d.spent,
 *       color: "var(--ct-delta-good)",
 *       colorAt: (d) => ((d.spent ?? 0) > d.pace ? "var(--ct-warning-text)" : "var(--ct-delta-good)"),
 *       callout: { label: "$10 under", tone: "success" },
 *     },
 *     { key: "pace", label: "Budget pace", y: (d) => d.pace, color: "var(--ct-fg-muted)", isDashed: true },
 *   ]}
 * />
 */
export function LineChart<D>({
  data,
  x,
  y,
  series,
  showArea = false,
  showAxes = true,
  height = 240,
  "aria-label": label,
  isSensitive,
  formatX,
  formatY,
  formatValue = formatY ?? String,
  formatTitle = formatX,
  numTicksY = 4,
  numTicksX = 5,
  isZoomed = false,
  ...props
}: LineChartProps<D>) {
  const { locale } = useLocale();
  const list = resolveSeries(series, y);
  const id = useId();
  const hasCallout = list.some((s) => s.callout);
  const lastOf = (s: ColoredSeries<D>) =>
    data.reduce((last, d, i) => (s.y(d) === null ? last : i), -1);
  const colorOf = (s: ColoredSeries<D>, d: D) => s.colorAt?.(d) ?? s.color;
  const strokeOf = (s: ColoredSeries<D>) =>
    s.colorAt ? `url(#${id}-${list.indexOf(s)})` : s.color;
  const times = data.map((d) => x(d).getTime());

  const scales = ({ innerWidth, innerHeight }: ChartSpace) => {
    const drawn = list.flatMap((s) => data.flatMap((d) => s.y(d) ?? []));
    const allY = isZoomed && drawn.length ? drawn : [0, ...drawn];
    const yMin = Math.min(...allY);
    const yMax = Math.max(...allY) || (yMin ? 0 : 1);
    const yPad = showAxes || isZoomed ? (yMax - yMin || 1) * 0.08 : 0;
    const yScale = scaleLinear({
      domain: [yMin - yPad, yMax + yPad],
      range: [innerHeight, 0],
      nice: showAxes,
    });
    const [low = 0, high = 0] = yScale.domain();
    return {
      yScale,
      floor: yMin < 0 ? yScale(Math.min(high, Math.max(low, 0))) : innerHeight,
      xScale: scaleTime({
        domain: [Math.min(...times), Math.max(...times)],
        range: [0, innerWidth],
      }),
    };
  };

  const sideWords = () => {
    const { yScale } = scales({ innerWidth: 1, innerHeight: 1 });
    return yScale
      .ticks(numTicksY)
      .map((v) => (formatY ?? yScale.tickFormat(numTicksY))(v));
  };

  return (
    <ChartShell
      {...props}
      isSensitive={isSensitive}
      aria-label={label}
      height={height}
      margin={
        showAxes
          ? { left: axisMargin(sideWords()) }
          : { top: hasCallout ? 40 : 12, right: 12, bottom: 12, left: 12 }
      }
      count={list.length ? data.length : 0}
      legend={list.length > 1 ? list : undefined}
      readout={(i) => ({
        title: formatTitle?.(x(data[i]!)) ?? x(data[i]!).toLocaleDateString(locale),
        rows: list.map((s) => {
          const v = s.y(data[i]!);
          return {
            label: s.label,
            value: v === null ? "—" : formatValue(v),
            color: colorOf(s, data[i]!),
          };
        }),
      })}
      anchor={(i, frame) => {
        const { xScale, yScale } = scales(frame);
        return {
          x: xScale(times[i]!),
          y: Math.min(
            frame.innerHeight,
            ...list.flatMap((s) => {
              const v = s.y(data[i]!);
              return v === null ? [] : yScale(v);
            }),
          ),
        };
      }}
      overlay={
        hasCallout
          ? (frame) => {
              const { xScale, yScale } = scales(frame);
              return list.map((s) => {
                const last = lastOf(s);
                if (!s.callout || last < 0) return null;
                const left = frame.margin.left + xScale(times[last]!);
                const top = frame.margin.top + yScale(s.y(data[last]!) ?? 0);
                return (
                  <div
                    key={s.key}
                    className="ct-chart-callout"
                    data-tone={s.callout.tone ?? "neutral"}
                    style={
                      {
                        "--ct-x": `${left}px`,
                        "--ct-y": `${top}px`,
                        "--ct-shift": `${(left / frame.width) * 100}%`,
                      } as CSSProperties
                    }
                  >
                    {s.callout.label}
                  </div>
                );
              });
            }
          : undefined
      }
    >
      {({ active, track, ...frame }) => {
        const { innerWidth, innerHeight, margin } = frame;
        const { xScale, yScale, floor } = scales(frame);
        const activeX = active === null ? 0 : xScale(times[active]!);

        return (
          <Group left={margin.left} top={margin.top}>
            {showAxes && (
              <>
                <GridRows
                  scale={yScale}
                  width={innerWidth}
                  numTicks={numTicksY}
                  className="ct-chart-grid"
                  stroke={CHART_GRID}
                />
                <AxisLeft
                  scale={yScale}
                  numTicks={numTicksY}
                  axisClassName="ct-chart-axis"
                  stroke={CHART_AXIS}
                  tickStroke={CHART_AXIS}
                  tickFormat={formatY ? (v) => formatY(+v) : undefined}
                  hideTicks
                  hideAxisLine
                />
                <AxisBottom
                  top={innerHeight}
                  scale={xScale}
                  numTicks={numTicksX}
                  axisClassName="ct-chart-axis"
                  stroke={CHART_AXIS}
                  tickStroke={CHART_AXIS}
                  tickFormat={formatX ? (v) => formatX(new Date(+v)) : undefined}
                />
              </>
            )}

            {list.map((s, i) => (
              <Group key={s.key}>
                {s.colorAt && (
                  <linearGradient
                    id={`${id}-${i}`}
                    gradientUnits="userSpaceOnUse"
                    x1={0}
                    x2={innerWidth}
                  >
                    {data.map((d, n) =>
                      s.y(d) === null ? null : (
                        <stop
                          key={n}
                          offset={innerWidth && xScale(times[n]!) / innerWidth}
                          style={{ stopColor: colorOf(s, d) }}
                        />
                      ),
                    )}
                  </linearGradient>
                )}
                {showArea && !s.isDashed && (
                  <AreaClosed
                    data={data}
                    defined={(d) => s.y(d) !== null}
                    x={(d) => xScale(x(d).getTime())}
                    y={(d) => yScale(s.y(d) ?? 0)}
                    yScale={yScale}
                    y0={floor}
                    curve={curveMonotoneX}
                    className="ct-area"
                    fill={strokeOf(s)}
                  />
                )}
                <LinePath
                  data={data}
                  defined={(d) => s.y(d) !== null}
                  x={(d) => xScale(x(d).getTime())}
                  y={(d) => yScale(s.y(d) ?? 0)}
                  curve={curveMonotoneX}
                  className="ct-line"
                  data-dashed={s.isDashed || undefined}
                  stroke={strokeOf(s)}
                />
                {data.map((d, n) => {
                  const v = s.y(d);
                  const isAlone = [data[n - 1], data[n + 1]].every(
                    (next) => next === undefined || s.y(next) === null,
                  );
                  return v !== null && isAlone ? (
                    <circle
                      key={n}
                      cx={xScale(times[n]!)}
                      cy={yScale(v)}
                      r={4}
                      fill={colorOf(s, d)}
                      className="ct-line-dot"
                    />
                  ) : null;
                })}
                {s.callout && active === null && lastOf(s) >= 0 && (
                  <circle
                    cx={xScale(times[lastOf(s)]!)}
                    cy={yScale(s.y(data[lastOf(s)]!) ?? 0)}
                    r={5}
                    className="ct-line-end"
                    style={
                      {
                        "--ct-swatch": colorOf(s, data[lastOf(s)]!),
                      } as CSSProperties
                    }
                  />
                )}
              </Group>
            ))}

            {active !== null && (
              <>
                <line
                  x1={activeX}
                  x2={activeX}
                  y1={0}
                  y2={innerHeight}
                  className="ct-crosshair"
                />
                {list.map((s) => {
                  const v = s.y(data[active]!);
                  return v === null ? null : (
                    <circle
                      key={s.key}
                      cx={activeX}
                      cy={yScale(v)}
                      r={4}
                      fill={colorOf(s, data[active]!)}
                      className="ct-line-dot"
                    />
                  );
                })}
              </>
            )}

            <rect
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              {...track((left) =>
                nearestIndex(
                  times.map((t) => xScale(t)),
                  left,
                ),
              )}
            />
          </Group>
        );
      }}
    </ChartShell>
  );
}
