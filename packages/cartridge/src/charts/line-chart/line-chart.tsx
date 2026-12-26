import { LinePath, AreaClosed } from "@visx/shape";
import { scaleTime, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { curveMonotoneX } from "@visx/curve";
import type { ChartFrameRenderProps } from "../chart-frame/chart-frame";
import { ChartShell } from "../chart-shell/chart-shell";
import { CHART_GRID, CHART_AXIS } from "../_utils/chart-colors";
import { nearestIndex } from "../_utils/scales";
import { resolveSeries, type ChartSeries } from "../_utils/series";

export interface LineChartProps<D> {
  data: D[];
  /** Names the chart for screen readers */
  label: string;
  /** The moment, as a Date */
  x: (d: D) => Date;
  /** The value, when there is one series */
  y?: ChartSeries<D>["y"];
  /** Several lines. Replaces `y`. */
  series?: ChartSeries<D>[];
  /** Tint under the lines that are not dashed */
  showArea?: boolean;
  height?: number;
  formatX?: (v: Date) => string;
  formatY?: (v: number) => string;
  /** Exact value in the readout. Defaults to `formatY`, which is often rounded for the axis. */
  formatValue?: (v: number) => string;
  /** Date in the readout. Defaults to `formatX`. */
  formatTitle?: (v: Date) => string;
  numTicksY?: number;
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
 *   label="Spending so far"
 *   data={[{ day: "2026-12-01", now: 40, before: 55 }, { day: "2026-12-02", now: 90, before: 80 }]}
 *   x={(d) => new Date(`${d.day}T00:00`)}
 *   series={[
 *     { key: "now", label: "This month", y: (d) => d.now },
 *     { key: "before", label: "Last month", y: (d) => d.before, isDashed: true },
 *   ]}
 *   showArea
 * />
 */
export function LineChart<D>({
  data,
  x,
  y,
  series,
  showArea = false,
  height = 240,
  label,
  isSensitive,
  formatX,
  formatY,
  formatValue = formatY ?? String,
  formatTitle = formatX ?? ((v) => v.toLocaleDateString()),
  numTicksY = 4,
  numTicksX = 5,
}: LineChartProps<D>) {
  const list = resolveSeries(series, y);
  const times = data.map((d) => x(d).getTime());

  const scales = ({ innerWidth, innerHeight }: ChartFrameRenderProps) => {
    const allY = list.flatMap((s) => data.map((d) => s.y(d) ?? 0));
    const yMin = Math.min(0, ...allY);
    const yMax = Math.max(...allY);
    const yPad = (yMax - yMin) * 0.08;
    return {
      xScale: scaleTime({
        domain: [Math.min(...times), Math.max(...times)],
        range: [0, innerWidth],
      }),
      yScale: scaleLinear({
        domain: [yMin - yPad, yMax + yPad],
        range: [innerHeight, 0],
        nice: true,
      }),
    };
  };

  return (
    <ChartShell
      isSensitive={isSensitive}
      label={label}
      height={height}
      count={list.length ? data.length : 0}
      legend={list.length > 1 ? list : undefined}
      readout={(i) => ({
        title: formatTitle(x(data[i]!)),
        rows: list.map((s) => {
          const v = s.y(data[i]!);
          return {
            label: s.label,
            value: v === null ? "—" : formatValue(v),
            color: s.color,
          };
        }),
      })}
      anchor={(i, frame) => {
        const { xScale, yScale } = scales(frame);
        return {
          x: xScale(times[i]!),
          y: Math.min(...list.map((s) => yScale(s.y(data[i]!) ?? 0))),
        };
      }}
    >
      {({ active, setActive, ...frame }) => {
        const { innerWidth, innerHeight, margin } = frame;
        const { xScale, yScale } = scales(frame);
        const activeX = active === null ? 0 : xScale(times[active]!);

        return (
          <Group left={margin.left} top={margin.top}>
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

            {list.map((s) => (
              <Group key={s.key}>
                {showArea && !s.isDashed && (
                  <AreaClosed
                    data={data}
                    defined={(d) => s.y(d) !== null}
                    x={(d) => xScale(x(d).getTime())}
                    y={(d) => yScale(s.y(d) ?? 0)}
                    yScale={yScale}
                    curve={curveMonotoneX}
                    className="ct-area"
                    fill={s.color}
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
                  stroke={s.color}
                />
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
                      fill={s.color}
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
              onMouseMove={(e) => {
                const left = e.clientX - e.currentTarget.getBoundingClientRect().left;
                setActive(
                  nearestIndex(
                    times.map((t) => xScale(t)),
                    left,
                  ),
                );
              }}
            />
          </Group>
        );
      }}
    </ChartShell>
  );
}
