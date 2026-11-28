import { useCallback, useState } from "react";
import { LinePath, AreaClosed } from "@visx/shape";
import { scaleTime, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { curveMonotoneX } from "@visx/curve";
import { ChartFrame } from "../chart-frame/chart-frame";
import { DEFAULT_MARGIN } from "../_utils/margin";
import { chartColor, CHART_GRID, CHART_AXIS } from "../_utils/chart-colors";

export interface LineChartSeries<D> {
  key: string;
  label: string;
  y: (d: D) => number;
  color?: string;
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
  numTicksY?: number;
  numTicksX?: number;
}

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
  numTicksY = 4,
  numTicksX = 5,
}: LineChartProps<D>) {
  const [hoveredX, setHoveredX] = useState<number | null>(null);

  const seriesList: LineChartSeries<D>[] = series ?? (y ? [{ key: "value", label: "", y }] : []);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGRectElement>, left: number) => {
    setHoveredX(e.clientX - e.currentTarget.getBoundingClientRect().left - left);
  }, []);

  return (
    <ChartFrame height={height} label={label}>
      {({ width, innerWidth, innerHeight, margin }) => {
        if (innerWidth <= 0 || innerHeight <= 0 || data.length === 0) return null;

        const allY = seriesList.flatMap(s => data.map(s.y));
        const yMin = Math.min(0, ...allY);
        const yMax = Math.max(...allY);
        const yPad = (yMax - yMin) * 0.08;

        const xScale = scaleTime({
          domain: [
            Math.min(...data.map(d => x(d).getTime())),
            Math.max(...data.map(d => x(d).getTime())),
          ],
          range: [0, innerWidth],
        });

        const yScale = scaleLinear({
          domain: [yMin - yPad, yMax + yPad],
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
              numTicks={numTicksX}
              axisClassName="ct-chart-axis"
              stroke={CHART_AXIS}
              tickStroke={CHART_AXIS}
              tickFormat={formatX ? (v) => formatX(new Date(+v)) : undefined}
            />

            {seriesList.map((s, i) => {
              const color = s.color ?? chartColor(i);
              return (
                <Group key={s.key}>
                  {area && (
                    <AreaClosed
                      data={data}
                      x={(d) => xScale(x(d).getTime())}
                      y={(d) => yScale(s.y(d))}
                      yScale={yScale}
                      curve={curveMonotoneX}
                      className="ct-area"
                      fill={color}
                    />
                  )}
                  <LinePath
                    data={data}
                    x={(d) => xScale(x(d).getTime())}
                    y={(d) => yScale(s.y(d))}
                    curve={curveMonotoneX}
                    className="ct-line"
                    stroke={color}
                  />
                </Group>
              );
            })}

            {hoveredX !== null && (
              <line
                x1={hoveredX}
                x2={hoveredX}
                y1={0}
                y2={innerHeight}
                className="ct-crosshair"
              />
            )}

            {/* Invisible hit rect */}
            <rect
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              onMouseMove={(e) => handleMouseMove(e, margin.left)}
              onMouseLeave={() => setHoveredX(null)}
            />
          </Group>
        );
      }}
    </ChartFrame>
  );
}
