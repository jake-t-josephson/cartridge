import { LinePath, AreaClosed } from "@visx/shape";
import { scaleLinear, scaleTime } from "@visx/scale";
import { curveMonotoneX } from "@visx/curve";
import { ChartFrame, type ChartFrameProps } from "../chart-frame/chart-frame";
import { known } from "../_utils/known";
import { SPARKLINE_MARGIN } from "../_utils/margin";
import { chartColor } from "../_utils/chart-colors";

export interface SparklineProps<D> extends Omit<
  ChartFrameProps,
  "children" | "overlay" | "margin" | "height"
> {
  /** What to draw */
  data: D[];
  /** Reads the day of a point */
  x: (d: D) => Date;
  /** Reads the value of a point. Null leaves a gap. */
  y: (d: D) => number | null;
  /** A chart colour, such as `var(--ct-chart-2)` */
  color?: string;
  /** Tint under the line */
  showArea?: boolean;
  /** In pixels. The width follows the space there is. */
  height?: number;
  /** Fills the space it is in without one. Set it beside words in a row. */
  width?: number;
  /** Names the trend for screen readers */
  "aria-label": string;
}

/**
 * A tiny trend without axes, to sit beside a number. To let people read values, use `LineChart`.
 *
 * @example
 * <Sparkline
 *   aria-label="Balance, last 3 days"
 *   data={[{ day: 1, value: 10 }, { day: 2, value: 14 }, { day: 3, value: 12 }]}
 *   x={(d) => new Date(2026, 11, d.day)}
 *   y={(d) => d.value}
 * />
 */
export function Sparkline<D>({
  data,
  x,
  y,
  color,
  showArea = true,
  height = 48,
  width,
  "aria-label": label,
  style,
  ...props
}: SparklineProps<D>) {
  const lineColor = color ?? chartColor(0);

  return (
    <ChartFrame
      {...props}
      height={height}
      margin={SPARKLINE_MARGIN}
      aria-label={label}
      style={width ? { width, flexShrink: 0, ...style } : style}
    >
      {({ innerWidth, innerHeight }) => {
        const allY = data.flatMap((d) => known(y(d)) ?? []);
        if (innerWidth <= 0 || innerHeight <= 0 || allY.length < 2) return null;

        const xScale = scaleTime({
          domain: [
            Math.min(...data.map((d) => x(d).getTime())),
            Math.max(...data.map((d) => x(d).getTime())),
          ],
          range: [0, innerWidth],
        });

        const yScale = scaleLinear({
          domain: [Math.min(...allY), Math.max(...allY)],
          range: [innerHeight, 0],
        });

        return (
          <>
            {showArea && (
              <AreaClosed
                data={data}
                x={(d) => xScale(x(d).getTime())}
                y={(d) => yScale(y(d) ?? 0)}
                defined={(d) => known(y(d)) !== null}
                yScale={yScale}
                curve={curveMonotoneX}
                className="ct-area"
                fill={lineColor}
              />
            )}
            <LinePath
              data={data}
              defined={(d) => known(y(d)) !== null}
              x={(d) => xScale(x(d).getTime())}
              y={(d) => yScale(y(d) ?? 0)}
              curve={curveMonotoneX}
              className="ct-line"
              stroke={lineColor}
            />
          </>
        );
      }}
    </ChartFrame>
  );
}
