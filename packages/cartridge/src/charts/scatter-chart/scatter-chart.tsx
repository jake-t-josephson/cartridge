import { scaleLinear, scaleSqrt } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import type { ChartSpace } from "../chart-frame/chart-frame";
import { ChartShell, type ChartElementProps } from "../chart-shell/chart-shell";
import { CHART_AXIS, CHART_GRID, chartColor } from "../_utils/chart-colors";
import { DEFAULT_MARGIN, axisMargin } from "../_utils/margin";

export interface ScatterChartProps<D> extends ChartElementProps {
  /** What to draw. One that has no finite number for `x` or `y` is left out. */
  data: D[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** How far to the right it goes */
  x: (d: D) => number;
  /** How far up it goes */
  y: (d: D) => number;
  /** What `x` measures, such as "Hours slept". Shown along the axis and in the readout. */
  titleX: string;
  /** What `y` measures, such as "Weight lifted" */
  titleY: string;
  /** What one dot is called, in the readout */
  formatTitle: (d: D) => string;
  /** Makes bigger dots for bigger values, such as how many people live there */
  area?: (d: D) => number;
  /** What `area` measures, in the readout */
  titleArea?: string;
  /** Gives each group its own colour and a legend. At most three stay easy to tell apart. */
  group?: (d: D) => string;
  /** In pixels. The width follows the space there is. */
  height?: number;
  /** Turns the value of `x` into words */
  formatX?: (v: number) => string;
  /** Turns the value of `y` into words, along the axis */
  formatY?: (v: number) => string;
  /** The exact value of `y` in the readout. Defaults to `formatY`. */
  formatValue?: (v: number) => string;
  /** Turns the value of `area` into words */
  formatArea?: (v: number) => string;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

const DOT = 5;
const BIGGEST = 24;

const spread = (values: number[]) => {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const pad = (high - low || Math.abs(high) || 1) * 0.08;
  return [low - pad, high + pad];
};

/**
 * Whether two amounts go together, with a dot for each thing. `area` adds a third amount as the
 * size of the dot. For amounts over time use `LineChart`.
 *
 * @example
 * <ScatterChart
 *   aria-label="Sleep and lifting"
 *   data={[
 *     { day: "Monday", sleep: 6, lifted: 180 },
 *     { day: "Wednesday", sleep: 8, lifted: 205 },
 *     { day: "Friday", sleep: 7.5, lifted: 200 },
 *   ]}
 *   x={(d) => d.sleep}
 *   y={(d) => d.lifted}
 *   titleX="Hours slept"
 *   titleY="Pounds lifted"
 *   formatTitle={(d) => d.day}
 * />
 *
 * @example
 * <ScatterChart
 *   aria-label="Price and rating of coffee bars"
 *   data={[
 *     { name: "Corner", price: 4, rating: 4.1, visits: 30, area: "North" },
 *     { name: "Station", price: 6, rating: 3.2, visits: 4, area: "South" },
 *   ]}
 *   x={(d) => d.price}
 *   y={(d) => d.rating}
 *   area={(d) => d.visits}
 *   group={(d) => d.area}
 *   titleX="Price"
 *   titleY="Rating"
 *   titleArea="Visits"
 *   formatTitle={(d) => d.name}
 *   formatX={(v) => `$${v}`}
 * />
 */
export function ScatterChart<D>({
  data,
  "aria-label": label,
  x,
  y,
  titleX,
  titleY,
  formatTitle,
  area,
  titleArea = "",
  group,
  height = 300,
  formatX = String,
  formatY = String,
  formatValue = formatY,
  formatArea = String,
  ...props
}: ScatterChartProps<D>) {
  const dots = data
    .filter((d) => Number.isFinite(x(d)) && Number.isFinite(y(d)))
    .sort((a, b) => x(a) - x(b) || y(a) - y(b));
  const groups = group ? [...new Set(data.map(group))] : [];
  const colorOf = (d: D) => chartColor(group ? groups.indexOf(group(d)) : 0);
  const sizes = scaleSqrt({
    domain: [0, Math.max(1, ...(area ? dots.map(area).filter(Number.isFinite) : []))],
    range: [0, BIGGEST],
  });
  const radiusOf = (d: D) => (area ? Math.max(3, sizes(area(d)) || 0) : DOT);

  const scales = ({ innerWidth, innerHeight }: ChartSpace) => ({
    xScale: scaleLinear({
      domain: dots.length ? spread(dots.map(x)) : [0, 1],
      range: [0, innerWidth],
      nice: true,
    }),
    yScale: scaleLinear({
      domain: dots.length ? spread(dots.map(y)) : [0, 1],
      range: [innerHeight, 0],
      nice: true,
    }),
  });
  const placeOf = (d: D, frame: ChartSpace) => {
    const { xScale, yScale } = scales(frame);
    return { x: xScale(x(d)), y: yScale(y(d)) };
  };

  return (
    <ChartShell
      {...props}
      aria-label={label}
      height={height}
      margin={{
        top: 32,
        bottom: DEFAULT_MARGIN.bottom + 16,
        left: axisMargin(
          scales({ innerWidth: 1, innerHeight: 1 }).yScale.ticks(4).map(formatY),
        ),
      }}
      count={dots.length}
      legend={
        groups.length > 1
          ? groups.map((name, i) => ({ label: name, color: chartColor(i) }))
          : undefined
      }
      readout={(i) => {
        const d = dots[i]!;
        return {
          title: group ? `${formatTitle(d)}, ${group(d)}` : formatTitle(d),
          rows: [
            { label: titleX, value: formatX(x(d)) },
            { label: titleY, value: formatValue(y(d)) },
            ...(area ? [{ label: titleArea, value: formatArea(area(d)) }] : []),
          ],
        };
      }}
      anchor={(i, frame) => placeOf(dots[i]!, frame)}
    >
      {({ active, track, ...frame }) => {
        const { innerWidth, innerHeight, margin } = frame;
        const { xScale, yScale } = scales(frame);
        const places = dots.map((d) => placeOf(d, frame));
        return (
          <Group left={margin.left} top={margin.top}>
            <GridRows
              scale={yScale}
              width={innerWidth}
              numTicks={4}
              className="ct-chart-grid"
              stroke={CHART_GRID}
            />
            <AxisLeft
              scale={yScale}
              numTicks={4}
              axisClassName="ct-chart-axis"
              tickFormat={(v) => formatY(+v)}
              hideTicks
              hideAxisLine
            />
            <AxisBottom
              top={innerHeight}
              scale={xScale}
              numTicks={Math.max(2, Math.min(6, Math.floor(innerWidth / 72)))}
              axisClassName="ct-chart-axis"
              stroke={CHART_AXIS}
              tickStroke={CHART_AXIS}
              tickFormat={(v) => formatX(+v)}
            />
            <text x={-margin.left} y={-16} className="ct-chart-axis-title">
              {titleY}
            </text>
            <text
              x={innerWidth}
              y={innerHeight + 44}
              textAnchor="end"
              className="ct-chart-axis-title"
            >
              {titleX}
            </text>
            {dots.map((d, i) => (
              <circle
                key={i}
                cx={places[i]!.x}
                cy={places[i]!.y}
                r={radiusOf(d)}
                fill={colorOf(d)}
                className="ct-chart-dot"
                data-active={active === i || undefined}
              />
            ))}
            <rect
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              {...track((left, top) => {
                const away = places.map((p) => Math.hypot(p.x - left, p.y - top));
                return away.indexOf(Math.min(...away));
              })}
            />
          </Group>
        );
      }}
    </ChartShell>
  );
}
