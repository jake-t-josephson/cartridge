import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import type { ChartSpace } from "../chart-frame/chart-frame";
import { ChartShell, type ChartElementProps } from "../chart-shell/chart-shell";
import { chartColor, CHART_AXIS, CHART_GRID } from "../_utils/chart-colors";
import { axisMargin } from "../_utils/margin";
import { domainWithZero, shorten } from "../_utils/scales";
import { waterfallBars, type WaterfallStep } from "../_utils/waterfall";
import { useStrings } from "../../provider/ui-provider";

export type { WaterfallStep };

export interface WaterfallChartProps extends ChartElementProps {
  /** Changes in order. Add `{ label, isTotal: true }` wherever the running total should show. */
  data: WaterfallStep[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** In pixels. The width follows the space there is. */
  height?: number;
  /** The words on the axis at the side, such as "$2k" */
  formatY?: (v: number) => string;
  /** Exact value in the readout. Defaults to `formatY`. */
  formatValue?: (v: number) => string;
  /** About how many marks the axis at the side has */
  numTicksY?: number;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

const COLORS = {
  total: chartColor(0),
  up: "var(--ct-delta-good)",
  down: "var(--ct-delta-bad)",
};
const CHAR_WIDTH = 7;

/**
 * How a total is reached: each change floats from where the last one ended. For parts
 * without an order use `DonutChart`.
 *
 * @example
 * <WaterfallChart
 *   aria-label="Where income went"
 *   data={[
 *     { label: "Income", value: 6200 },
 *     { label: "Rent", value: -1850 },
 *     { label: "Left over", isTotal: true },
 *   ]}
 *   formatY={(v) => `$${v}`}
 * />
 */
export function WaterfallChart({
  data,
  height = 280,
  "aria-label": label,
  isSensitive,
  formatY = String,
  formatValue = formatY,
  numTicksY = 4,
  ...props
}: WaterfallChartProps) {
  const strings = useStrings();
  const bars = waterfallBars(data);
  const ids = bars.map((_, i) => String(i));
  const signed = (kind: string, v: number, format: (v: number) => string) =>
    kind === "total" ? format(v) : `${v < 0 ? "−" : "+"}${format(Math.abs(v))}`;

  const scales = ({ innerWidth, innerHeight }: ChartSpace) => ({
    band: scaleBand({ domain: ids, range: [0, innerWidth], padding: 0.25 }),
    yScale: scaleLinear({
      domain: domainWithZero(bars.flatMap((b) => [b.start, b.end])),
      range: [innerHeight, 0],
      nice: true,
    }),
  });

  return (
    <ChartShell
      {...props}
      isSensitive={isSensitive}
      aria-label={label}
      height={height}
      margin={{
        top: 24,
        left: axisMargin(
          scales({ innerWidth: 1, innerHeight: 1 }).yScale.ticks(numTicksY).map(formatY),
        ),
      }}
      count={bars.length}
      readout={(i) => {
        const b = bars[i]!;
        return {
          title: b.label,
          rows: [
            {
              label: "",
              value: signed(b.kind, b.amount, formatValue),
              color: COLORS[b.kind],
            },
            ...(b.kind === "total"
              ? []
              : [{ label: strings.leavesLabel, value: formatValue(b.end) }]),
          ],
        };
      }}
      anchor={(i, frame) => {
        const { band, yScale } = scales(frame);
        return {
          x: (band(ids[i]!) ?? 0) + band.bandwidth() / 2,
          y: yScale(Math.max(bars[i]!.start, bars[i]!.end)),
        };
      }}
    >
      {({ active, track, ...frame }) => {
        const { innerWidth, innerHeight, margin } = frame;
        const { band, yScale } = scales(frame);
        const room = Math.floor(band.step() / CHAR_WIDTH);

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
              tickFormat={(v) => formatY(+v)}
              hideTicks
              hideAxisLine
            />
            <AxisBottom
              top={innerHeight}
              scale={band}
              axisClassName="ct-chart-axis"
              stroke={CHART_AXIS}
              tickStroke={CHART_AXIS}
              tickFormat={(v) => shorten(bars[Number(v)]!.label, room)}
            />
            {bars.map((b, i) => {
              const left = band(ids[i]!) ?? 0;
              const top = yScale(Math.max(b.start, b.end));
              const bottom = yScale(Math.min(b.start, b.end));
              const text = signed(b.kind, b.amount, formatY);
              return (
                <g key={ids[i]}>
                  <rect
                    x={left}
                    y={top}
                    width={band.bandwidth()}
                    height={Math.max(1, bottom - top)}
                    rx={3}
                    fill={COLORS[b.kind]}
                    className="ct-bar"
                    data-dimmed={active !== null && active !== i ? "" : undefined}
                  />
                  {i < bars.length - 1 && (
                    <line
                      x1={left + band.bandwidth()}
                      x2={left + band.step()}
                      y1={yScale(b.end)}
                      y2={yScale(b.end)}
                      className="ct-chart-connector"
                    />
                  )}
                  {text.length < room && (
                    <text
                      x={left + band.bandwidth() / 2}
                      y={top - 6}
                      textAnchor="middle"
                      className="ct-chart-value"
                    >
                      {text}
                    </text>
                  )}
                </g>
              );
            })}
            {yScale.domain()[0]! < 0 && (
              <line
                x2={innerWidth}
                y1={yScale(0)}
                y2={yScale(0)}
                className="ct-chart-zero"
              />
            )}
            <g {...track((left) => Math.floor(left / band.step()))}>
              {ids.map((id) => (
                <rect
                  key={id}
                  x={(band(id) ?? 0) - (band.step() - band.bandwidth()) / 2}
                  width={band.step()}
                  height={innerHeight}
                  fill="transparent"
                />
              ))}
            </g>
          </Group>
        );
      }}
    </ChartShell>
  );
}
