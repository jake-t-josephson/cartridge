import { LinePath, AreaClosed } from "@visx/shape";
import { scaleLinear, scaleTime } from "@visx/scale";
import { curveMonotoneX } from "@visx/curve";
import { ChartFrame } from "../chart-frame/chart-frame";
import { SPARKLINE_MARGIN } from "../_utils/margin";
import { chartColor } from "../_utils/chart-colors";

export interface SparklineProps<D> {
  data: D[];
  x: (d: D) => Date;
  y: (d: D) => number;
  color?: string;
  area?: boolean;
  height?: number;
  label?: string;
}

export function Sparkline<D>({
  data,
  x,
  y,
  color,
  area = true,
  height = 48,
  label,
}: SparklineProps<D>) {
  const lineColor = color ?? chartColor(0);

  return (
    <ChartFrame height={height} margin={SPARKLINE_MARGIN} label={label}>
      {({ innerWidth, innerHeight }) => {
        if (innerWidth <= 0 || innerHeight <= 0 || data.length < 2) return null;

        const xScale = scaleTime({
          domain: [
            Math.min(...data.map((d) => x(d).getTime())),
            Math.max(...data.map((d) => x(d).getTime())),
          ],
          range: [0, innerWidth],
        });

        const allY = data.map(y);
        const yScale = scaleLinear({
          domain: [Math.min(...allY), Math.max(...allY)],
          range: [innerHeight, 0],
        });

        return (
          <>
            {area && (
              <AreaClosed
                data={data}
                x={(d) => xScale(x(d).getTime())}
                y={(d) => yScale(y(d))}
                yScale={yScale}
                curve={curveMonotoneX}
                className="ct-area"
                fill={lineColor}
              />
            )}
            <LinePath
              data={data}
              x={(d) => xScale(x(d).getTime())}
              y={(d) => yScale(y(d))}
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
