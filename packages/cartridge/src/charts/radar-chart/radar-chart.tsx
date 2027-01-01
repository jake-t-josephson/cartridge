import { Group } from "@visx/group";
import type { ChartSpace } from "../chart-frame/chart-frame";
import { ChartShell, type ChartElementProps } from "../chart-shell/chart-shell";
import { CHAR_WIDTH } from "../_utils/margin";
import { shorten } from "../_utils/scales";
import { resolveSeries, type ChartSeries } from "../_utils/series";

export interface RadarChartProps<D> extends ChartElementProps {
  /** One item for each corner, from three to about eight */
  data: D[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** What the corner is called, such as "Chest" */
  x: (d: D) => string;
  /** The value, when there is one series. Zero is the middle. */
  y?: ChartSeries<D>["y"];
  /** Two or three shapes to compare. Replaces `y`. */
  series?: ChartSeries<D>[];
  /** What the outer edge stands for. Defaults to the biggest value. */
  maxValue?: number;
  /** In pixels. The width follows the space there is. */
  height?: number;
  /** Turns a value into words */
  formatValue?: (v: number) => string;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

const RINGS = [0.25, 0.5, 0.75, 1];
const MARGIN = { top: 28, right: 12, bottom: 28, left: 12 };

/**
 * The shape of one thing across a few measures with the same unit, such as sets per muscle group,
 * and how it compares with another. To compare the amounts themselves, `BarChart` is easier to read.
 *
 * @example
 * <RadarChart
 *   aria-label="Sets by muscle group"
 *   data={[
 *     { muscle: "Chest", now: 12, before: 9 },
 *     { muscle: "Back", now: 14, before: 14 },
 *     { muscle: "Legs", now: 6, before: 12 },
 *     { muscle: "Arms", now: 9, before: 8 },
 *   ]}
 *   x={(d) => d.muscle}
 *   series={[
 *     { key: "now", label: "This week", y: (d) => d.now },
 *     { key: "before", label: "Last week", y: (d) => d.before, isDashed: true },
 *   ]}
 *   formatValue={(v) => `${v} sets`}
 * />
 */
export function RadarChart<D>({
  data,
  "aria-label": label,
  x,
  y,
  series,
  maxValue,
  height = 300,
  formatValue = String,
  ...props
}: RadarChartProps<D>) {
  const list = resolveSeries(series, y);
  const biggest =
    maxValue ?? (Math.max(0, ...list.flatMap((s) => data.map((d) => s.y(d) ?? 0))) || 1);
  const longest = Math.max(0, ...data.map((d) => x(d).length)) * CHAR_WIDTH;

  const spaceOf = ({ innerWidth, innerHeight }: ChartSpace) => {
    const words = Math.min(longest + 8, innerWidth / 4);
    return {
      words,
      center: { x: innerWidth / 2, y: innerHeight / 2 },
      radius: Math.max(0, Math.min(innerHeight / 2, innerWidth / 2 - words)),
    };
  };
  const pointAt = (i: number, share: number, frame: ChartSpace) => {
    const { center, radius } = spaceOf(frame);
    const angle = (i / data.length) * 2 * Math.PI - Math.PI / 2;
    return {
      x: center.x + Math.cos(angle) * radius * share,
      y: center.y + Math.sin(angle) * radius * share,
    };
  };
  const shareOf = (v: number | null) =>
    Math.min(1, Math.max(0, (v ?? 0) / (biggest || 1)));
  const shape = (shares: number[], frame: ChartSpace) =>
    shares
      .map((share, i) => pointAt(i, share, frame))
      .map((p) => `${p.x},${p.y}`)
      .join(" ");

  return (
    <ChartShell
      {...props}
      aria-label={label}
      height={height}
      margin={MARGIN}
      count={list.length ? data.length : 0}
      legend={list.length > 1 ? list : undefined}
      readout={(i) => ({
        title: x(data[i]!),
        rows: list.map((s) => {
          const v = s.y(data[i]!);
          return {
            label: s.label,
            value: v === null ? "—" : formatValue(v),
            color: s.color,
          };
        }),
      })}
      anchor={(i, frame) =>
        pointAt(i, Math.max(...list.map((s) => shareOf(s.y(data[i]!)))), frame)
      }
    >
      {({ active, track, ...frame }) => {
        const { margin } = frame;
        const { center, words } = spaceOf(frame);
        return (
          <Group left={margin.left} top={margin.top}>
            <g className="ct-chart-web">
              {RINGS.map((share) => (
                <polygon
                  key={share}
                  points={shape(
                    data.map(() => share),
                    frame,
                  )}
                />
              ))}
              {data.map((d, i) => {
                const end = pointAt(i, 1, frame);
                return (
                  <line key={x(d)} x1={center.x} y1={center.y} x2={end.x} y2={end.y} />
                );
              })}
            </g>
            <g className="ct-chart-axis">
              {data.map((d, i) => {
                const end = pointAt(i, 1, frame);
                const side = Math.abs(end.x - center.x) < 1 ? 0 : end.x - center.x;
                return (
                  <text
                    key={x(d)}
                    x={end.x + Math.sign(side) * 8}
                    y={end.y + (side ? 0 : Math.sign(end.y - center.y) * 14)}
                    dy="0.35em"
                    textAnchor={side ? (side > 0 ? "start" : "end") : "middle"}
                    className={active === i ? "ct-chart-selected-label" : undefined}
                  >
                    {shorten(
                      x(d),
                      side ? Math.max(3, Math.floor(words / CHAR_WIDTH)) : 24,
                    )}
                  </text>
                );
              })}
            </g>
            {list.map((s) => {
              const points = shape(
                data.map((d) => shareOf(s.y(d))),
                frame,
              );
              return (
                <g key={s.key}>
                  {!s.isDashed && (
                    <polygon points={points} fill={s.color} className="ct-area" />
                  )}
                  <polygon
                    points={points}
                    stroke={s.color}
                    className="ct-line"
                    data-dashed={s.isDashed || undefined}
                  />
                </g>
              );
            })}
            {active !== null &&
              list.map((s) => {
                const p = pointAt(active, shareOf(s.y(data[active]!)), frame);
                return (
                  <circle
                    key={s.key}
                    cx={p.x}
                    cy={p.y}
                    r={4}
                    fill={s.color}
                    className="ct-line-dot"
                  />
                );
              })}
            <rect
              width={frame.innerWidth}
              height={frame.innerHeight}
              fill="transparent"
              {...track((left, top) => {
                const angle = Math.atan2(top - center.y, left - center.x) + Math.PI / 2;
                const turn = (angle / (2 * Math.PI) + 1) % 1;
                return Math.round(turn * data.length) % data.length;
              })}
            />
          </Group>
        );
      }}
    </ChartShell>
  );
}
