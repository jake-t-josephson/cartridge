import { LinePath, AreaClosed } from "@visx/shape";
import { scaleTime, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { curveMonotoneX } from "@visx/curve";
import type { ChartFrameRenderProps } from "../chart-frame/chart-frame";
import { ChartShell } from "../chart-shell/chart-shell";
import { chartColor, CHART_GRID, CHART_AXIS } from "../_utils/chart-colors";
import { nearestIndex } from "../_utils/scales";

export interface LineChartSeries<D> {
  key: string;
  label: string;
  y: (d: D) => number;
  color?: string;
  /** For a target, forecast or last year: something to compare with, not the measure itself */
  dashed?: boolean;
}

export interface LineChartProps<D> {
  data: D[];
  /** X accessor — must return a Date */
  x: (d: D) => Date;
  /** Y accessor for single-series. Use `series` for multi-series. */
  y?: (d: D) => number;
  /** Multi-series config. When provided, `y` is ignored. */
  series?: LineChartSeries<D>[];
  /** Fill area under the line */
  area?: boolean;
  height?: number;
  label?: string;
  formatX?: (v: Date) => string;
  formatY?: (v: number) => string;
  /** Exact value in the readout. Defaults to `formatY`, which is often rounded for the axis. */
  formatValue?: (v: number) => string;
  /** Date in the readout. Defaults to `formatX`. */
  formatTitle?: (v: Date) => string;
  numTicksY?: number;
  numTicksX?: number;
  /** Shown by default when there is more than one series */
  showLegend?: boolean;
}

/** One or more values over time. Point at it or use the arrow keys to read every series at once. */
export function LineChart<D>({
  data,
  x,
  y,
  series,
  area = false,
  height = 240,
  label,
  formatX,
  formatY,
  formatValue = formatY ?? String,
  formatTitle = formatX ?? ((v) => v.toLocaleDateString()),
  numTicksY = 4,
  numTicksX = 5,
  showLegend,
}: LineChartProps<D>) {
  const list = (series ?? (y ? [{ key: "value", label: "", y }] : [])).map((s, i) => ({
    dashed: false,
    ...s,
    color: s.color ?? chartColor(i),
  }));
  const times = data.map((d) => x(d).getTime());

  const scales = ({ innerWidth, innerHeight }: ChartFrameRenderProps) => {
    const allY = list.flatMap((s) => data.map(s.y));
    const yMin = Math.min(0, ...allY);
    const yMax = Math.max(...allY);
    const yPad = (yMax - yMin) * 0.08;
    return {
      xScale: scaleTime({ domain: [Math.min(...times), Math.max(...times)], range: [0, innerWidth] }),
      yScale: scaleLinear({ domain: [yMin - yPad, yMax + yPad], range: [innerHeight, 0], nice: true }),
    };
  };

  return (
    <ChartShell
      label={label}
      height={height}
      count={list.length ? data.length : 0}
      legend={(showLegend ?? list.length > 1) ? list : undefined}
      readout={(i) => ({
        title: formatTitle(x(data[i]!)),
        rows: list.map((s) => ({ label: s.label, value: formatValue(s.y(data[i]!)), color: s.color })),
      })}
      anchor={(i, frame) => {
        const { xScale, yScale } = scales(frame);
        return { x: xScale(times[i]!), y: Math.min(...list.map((s) => yScale(s.y(data[i]!)))) };
      }}
    >
      {({ active, setActive, ...frame }) => {
        const { innerWidth, innerHeight, margin } = frame;
        const { xScale, yScale } = scales(frame);
        const activeX = active === null ? 0 : xScale(times[active]!);

        return (
          <Group left={margin.left} top={margin.top}>
            <GridRows scale={yScale} width={innerWidth} numTicks={numTicksY} className="ct-chart-grid" stroke={CHART_GRID} />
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
                {area && !s.dashed && (
                  <AreaClosed
                    data={data}
                    x={(d) => xScale(x(d).getTime())}
                    y={(d) => yScale(s.y(d))}
                    yScale={yScale}
                    curve={curveMonotoneX}
                    className="ct-area"
                    fill={s.color}
                  />
                )}
                <LinePath
                  data={data}
                  x={(d) => xScale(x(d).getTime())}
                  y={(d) => yScale(s.y(d))}
                  curve={curveMonotoneX}
                  className="ct-line"
                  data-dashed={s.dashed || undefined}
                  stroke={s.color}
                />
              </Group>
            ))}

            {active !== null && (
              <>
                <line x1={activeX} x2={activeX} y1={0} y2={innerHeight} className="ct-crosshair" />
                {list.map((s) => (
                  <circle key={s.key} cx={activeX} cy={yScale(s.y(data[active]!))} r={4} fill={s.color} className="ct-line-dot" />
                ))}
              </>
            )}

            <rect
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              onMouseMove={(e) => {
                const left = e.clientX - e.currentTarget.getBoundingClientRect().left;
                setActive(nearestIndex(times.map((t) => xScale(t)), left));
              }}
            />
          </Group>
        );
      }}
    </ChartShell>
  );
}
