import { BarStack } from "@visx/shape";
import { scaleBand, scaleLinear, scaleOrdinal } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { ChartFrame } from "../chart-frame/chart-frame";
import { CHART_COLORS, CHART_GRID, CHART_AXIS } from "../_utils/chart-colors";

export interface StackedBarSeries {
  key: string;
  label: string;
  color?: string;
}

export interface StackedBarChartProps<D extends Record<string, unknown>> {
  data: D[];
  /** X accessor — returns a category or date string */
  x: (d: D) => string;
  series: StackedBarSeries[];
  height?: number;
  label?: string;
  formatY?: (v: number) => string;
  numTicksY?: number;
  barPadding?: number;
  showLegend?: boolean;
}

export function StackedBarChart<D extends Record<string, unknown>>({
  data,
  x,
  series,
  height = 240,
  label,
  formatY,
  numTicksY = 4,
  barPadding = 0.25,
  showLegend = true,
}: StackedBarChartProps<D>) {
  const keys = series.map((s) => s.key);
  const colorScale = scaleOrdinal({
    domain: keys,
    range: series.map((s, i) => s.color ?? CHART_COLORS[i % CHART_COLORS.length] ?? "var(--ct-chart-1)"),
  });

  const totals = data.map((d) =>
    keys.reduce((sum, k) => sum + (Number(d[k]) || 0), 0),
  );

  return (
    <div>
      <ChartFrame height={height} label={label}>
        {({ innerWidth, innerHeight, margin }) => {
          if (innerWidth <= 0 || innerHeight <= 0 || data.length === 0) return null;

          const xScale = scaleBand({
            domain: data.map(x),
            range: [0, innerWidth],
            padding: barPadding,
          });

          const yScale = scaleLinear({
            domain: [0, Math.max(...totals) * 1.1],
            range: [innerHeight, 0],
            nice: true,
          });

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
                axisClassName="ct-chart-axis"
                stroke={CHART_AXIS}
                tickStroke={CHART_AXIS}
              />
              <BarStack
                data={data as Record<string, unknown>[]}
                keys={keys}
                x={(d) => x(d as D)}
                xScale={xScale}
                yScale={yScale}
                color={colorScale}
              >
                {(barStacks) =>
                  barStacks.map((barStack) =>
                    barStack.bars.map((bar) => (
                      <rect
                        key={`bar-stack-${barStack.index}-${bar.index}`}
                        x={bar.x}
                        y={bar.y}
                        height={bar.height}
                        width={bar.width}
                        fill={bar.color}
                        rx={bar.index === barStack.bars.length - 1 ? 4 : 0}
                        className="ct-bar"
                      />
                    )),
                  )
                }
              </BarStack>
            </Group>
          );
        }}
      </ChartFrame>

      {showLegend && (
        <div className="ct-chart-legend">
          {series.map((s, i) => (
            <div key={s.key} className="ct-chart-legend__item">
              <span
                className="ct-chart-legend__swatch"
                style={{ backgroundColor: s.color ?? CHART_COLORS[i % CHART_COLORS.length] }}
              />
              {s.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
