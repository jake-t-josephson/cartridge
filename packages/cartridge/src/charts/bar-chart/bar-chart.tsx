import { useState } from "react";
import { Bar } from "@visx/shape";
import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { ChartFrame } from "../chart-frame/chart-frame";
import { chartColor, CHART_GRID, CHART_AXIS } from "../_utils/chart-colors";

export interface BarChartProps<D> {
  data: D[];
  /** X accessor — returns a category string */
  x: (d: D) => string;
  /** Y accessor — returns a number */
  y: (d: D) => number;
  /** Color per bar. Defaults to cycling through categorical palette. */
  color?: string | ((d: D, index: number) => string);
  height?: number;
  label?: string;
  formatY?: (v: number) => string;
  numTicksY?: number;
  barPadding?: number;
}

export function BarChart<D>({
  data,
  x,
  y,
  color,
  height = 240,
  label,
  formatY,
  numTicksY = 4,
  barPadding = 0.3,
}: BarChartProps<D>) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const getColor = (d: D, i: number): string => {
    if (!color) return chartColor(0);
    if (typeof color === "string") return color;
    return color(d, i);
  };

  return (
    <ChartFrame height={height} label={label}>
      {({ innerWidth, innerHeight, margin }) => {
        if (innerWidth <= 0 || innerHeight <= 0 || data.length === 0) return null;

        const categories = data.map(x);
        const values = data.map(y);
        const yMax = Math.max(...values);

        const xScale = scaleBand({
          domain: categories,
          range: [0, innerWidth],
          padding: barPadding,
        });

        const yScale = scaleLinear({
          domain: [0, yMax * 1.1],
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

            {data.map((d, i) => {
              const barX = xScale(x(d)) ?? 0;
              const barWidth = xScale.bandwidth();
              const barY = yScale(y(d));
              const barHeight = innerHeight - barY;

              return (
                <Bar
                  key={x(d)}
                  x={barX}
                  y={barY}
                  width={barWidth}
                  height={barHeight}
                  fill={getColor(d, i)}
                  rx={4}
                  className="ct-bar"
                  data-dimmed={hoveredIndex !== null && hoveredIndex !== i ? "" : undefined}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              );
            })}
          </Group>
        );
      }}
    </ChartFrame>
  );
}
