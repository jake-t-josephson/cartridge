import { Fragment, useState, type CSSProperties } from "react";
import { Button } from "react-aria-components";
import { LinePath } from "@visx/shape";
import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import type { ChartSpace } from "../chart-frame/chart-frame";
import { ChartShell, type ChartElementProps } from "../chart-shell/chart-shell";
import { CHART_AXIS, CHART_GRID } from "../_utils/chart-colors";
import { known } from "../_utils/known";
import { CHAR_WIDTH, axisMargin } from "../_utils/margin";
import { domainWithZero, shorten, thinLabels } from "../_utils/scales";
import { resolveSeries, type ChartSeries } from "../_utils/series";
import { stackValues } from "../_utils/stack";

export interface BarChartProps<D> extends ChartElementProps {
  /** What to draw */
  data: D[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** The category, unique per item, such as "2026-12" */
  x: (d: D) => string;
  /** The value, when there is one series */
  y?: ChartSeries<D>["y"];
  /** Several values per category. Replaces `y`. */
  series?: ChartSeries<D>[];
  /** `grouped` compares the series; `stacked` shows what they add up to */
  layout?: "grouped" | "stacked";
  /** A line over the bars, in the same unit */
  line?: ChartSeries<D>;
  /** Draws `line` as steps, for a budget that changes by month. Leave it off for a line from point to point. */
  isStepped?: boolean;
  /** The category to mark as selected, or null for none */
  selectedKey?: string | null;
  /** The bar picked at first, when you don't hold `selectedKey` yourself */
  defaultSelectedKey?: string;
  /** Makes categories selectable by click, or by arrow keys and Enter */
  onSelectionChange?: (key: string) => void;
  /** Makes the tag with the selected category's `line` value a button, such as to change that budget. The tag shows with `showAxes={false}`. */
  onTagPress?: () => void;
  /** Names the colours above the chart. Turn it off when a list beside it does that. */
  showLegend?: boolean;
  /** Turn off in a small panel: no amounts beside the bars, every category named, and the selected category's `line` value in a tag. Use a short `formatX`, such as "J". */
  showAxes?: boolean;
  /** In pixels. The width follows the space there is. */
  height?: number;
  /** The words on the axis below, such as "Jan" */
  formatX?: (v: string) => string;
  /** The words on the axis at the side, such as "$2k" */
  formatY?: (v: number) => string;
  /** Exact value in the readout. Defaults to `formatY`. */
  formatValue?: (v: number) => string;
  /** Category in the readout. Defaults to `formatX`. */
  formatTitle?: (v: string) => string;
  /** About how many marks the axis at the side has */
  numTicksY?: number;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

/**
 * Compares amounts between categories or months. Point at it, or use the arrow keys, to
 * read every value. For many points over time use `LineChart`; for long names use
 * `BarList`; for how a total is reached use `WaterfallChart`.
 *
 * @example
 * <BarChart
 *   aria-label="Income and spending"
 *   data={[{ month: "Nov", income: 6200, spending: 4100 }, { month: "Dec", income: 6200, spending: 5300 }]}
 *   x={(d) => d.month}
 *   series={[
 *     { key: "in", label: "Income", y: (d) => d.income },
 *     { key: "out", label: "Spending", y: (d) => d.spending },
 *   ]}
 *   line={{ key: "net", label: "Net", y: (d) => d.income - d.spending }}
 *   formatY={(v) => `$${v}`}
 * />
 *
 * @example
 * <BarChart
 *   aria-label="Food by month"
 *   data={[{ month: "Nov", spent: 480 }, { month: "Dec", spent: 560 }]}
 *   x={(d) => d.month}
 *   series={[
 *     {
 *       key: "spent",
 *       label: "Spent",
 *       y: (d) => d.spent,
 *       color: "var(--ct-success)",
 *       colorAt: (d) => (d.spent > 500 ? "var(--ct-danger)" : "var(--ct-success)"),
 *     },
 *   ]}
 *   line={{ key: "budget", label: "Budget", y: () => 500 }}
 *   isStepped
 * />
 *
 * @example
 * <BarChart
 *   aria-label="Food by month"
 *   data={[{ month: "Nov", spent: 480 }, { month: "Dec", spent: 560 }]}
 *   x={(d) => d.month}
 *   y={(d) => d.spent}
 *   line={{ key: "budget", label: "Budget", y: () => 500 }}
 *   isStepped
 *   showAxes={false}
 *   selectedKey="Dec"
 *   onSelectionChange={(month) => console.log(month)}
 *   onTagPress={() => console.log("Change the budget")}
 *   formatX={(month) => month.slice(0, 1)}
 *   formatY={(v) => `$${v}`}
 * />
 */
export function BarChart<D>({
  data,
  "aria-label": label,
  isSensitive,
  x,
  y,
  series,
  layout = "grouped",
  line,
  isStepped = false,
  selectedKey: heldKey,
  defaultSelectedKey,
  onSelectionChange,
  onTagPress,
  showLegend = true,
  showAxes = true,
  height = 260,
  formatX = String,
  formatY = String,
  formatValue = formatY,
  formatTitle = formatX,
  numTicksY = 4,
  ...props
}: BarChartProps<D>) {
  const [ownKey, setOwnKey] = useState(defaultSelectedKey);
  const selectedKey = heldKey === undefined ? ownKey : heldKey;
  const canPick = Boolean(onSelectionChange) || defaultSelectedKey !== undefined;
  const pick = (key: string) => {
    setOwnKey(key);
    onSelectionChange?.(key);
  };
  const bars = resolveSeries(series, y);
  const overlay = line && {
    ...line,
    y: (d: D) => known(line.y(d)),
    color: line.color ?? "var(--ct-fg)",
  };
  const all = overlay ? [...bars, overlay] : bars;
  const keys = data.map(x);
  const isStacked = layout === "stacked";
  const picked = data.find((d) => x(d) === selectedKey);
  const tagValue = showAxes || !overlay || !picked ? null : overlay.y(picked);
  const tag = tagValue === null ? "" : formatY(tagValue);
  const tagWidth = tag.length * 8 + 18;
  const spans = data.map((d) => {
    const values = bars.map((s) => s.y(d));
    return isStacked
      ? stackValues(values)
      : values.map((v) => (v === null ? null : { start: 0, end: v }));
  });

  const scales = ({ innerWidth, innerHeight }: ChartSpace) => {
    const values = [
      ...spans.flat().map((s) => s?.end ?? 0),
      ...(overlay ? data.map((d) => overlay.y(d) ?? 0) : []),
    ];
    const band = scaleBand({ domain: keys, range: [0, innerWidth], padding: 0.25 });
    return {
      band,
      group: scaleBand({
        domain: isStacked ? [""] : bars.map((s) => s.key),
        range: [0, band.bandwidth()],
        padding: isStacked || bars.length === 1 ? 0 : 0.08,
      }),
      yScale: scaleLinear({
        domain: domainWithZero(values),
        range: [innerHeight, 0],
        nice: true,
      }),
    };
  };

  return (
    <ChartShell
      {...props}
      isSensitive={isSensitive}
      aria-label={label}
      height={height}
      margin={
        showAxes
          ? {
              left: axisMargin(
                scales({ innerWidth: 1, innerHeight: 1 })
                  .yScale.ticks(numTicksY)
                  .map(formatY),
              ),
            }
          : { top: 14, right: overlay ? Math.max(tagWidth, 58) : 4, bottom: 24, left: 4 }
      }
      count={data.length}
      legend={showLegend && all.length > 1 ? all : undefined}
      onSelect={
        canPick
          ? (i) => {
              pick(keys[i]!);
            }
          : undefined
      }
      readout={(i) => ({
        title: formatTitle(keys[i]!),
        rows: all.map((s) => {
          const v = s.y(data[i]!);
          return {
            label: s.label,
            value: v === null ? "—" : formatValue(v),
            color: s.colorAt?.(data[i]!) ?? s.color,
          };
        }),
      })}
      anchor={(i, frame) => {
        const { band, yScale } = scales(frame);
        return {
          x: (band(keys[i]!) ?? 0) + band.bandwidth() / 2,
          y: yScale(Math.max(0, ...spans[i]!.map((s) => s?.end ?? 0))),
        };
      }}
      controls={(frame) =>
        onTagPress &&
        tagValue !== null && (
          <Button
            aria-label={`${overlay!.label}: ${tag}`}
            className="ct-chart-tag-button"
            style={
              {
                "--ct-x": `${frame.margin.left + frame.innerWidth + 2}px`,
                "--ct-y": `${frame.margin.top + scales(frame).yScale(tagValue)}px`,
                "--ct-w": `${tagWidth}px`,
              } as CSSProperties
            }
            onPress={onTagPress}
          />
        )
      }
    >
      {({ active, track, ...frame }) => {
        const { innerWidth, innerHeight, margin } = frame;
        const { band, group, yScale } = scales(frame);
        const zero = yScale(0);
        const longest = Math.max(0, ...keys.map((key) => formatX(key).length));
        const labelled = showAxes
          ? thinLabels(
              keys,
              innerWidth,
              Math.min(96, Math.max(48, longest * CHAR_WIDTH + 8)),
            )
          : keys;
        const stepEnd =
          (band(selectedKey ?? "") ?? 0) + (band.step() + band.bandwidth()) / 2;
        const room = Math.floor(innerWidth / labelled.length / CHAR_WIDTH);

        return (
          <Group left={margin.left} top={margin.top}>
            {showAxes && (
              <>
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
              </>
            )}
            <AxisBottom
              top={innerHeight}
              scale={band}
              axisClassName="ct-chart-axis"
              stroke={CHART_AXIS}
              tickStroke={CHART_AXIS}
              hideTicks={!showAxes}
              tickLength={showAxes ? undefined : 4}
              tickValues={labelled}
              tickLabelProps={(v) => ({
                dy: "0.25em",
                textAnchor: "middle",
                className:
                  !showAxes && String(v) === selectedKey
                    ? "ct-chart-selected-label"
                    : undefined,
              })}
              tickFormat={(v) => shorten(formatX(String(v)), room)}
            />
            {data.map((_, i) => {
              const left = band(keys[i]!) ?? 0;
              return (
                <Fragment key={keys[i]}>
                  {keys[i] === selectedKey && (
                    <rect
                      x={left - band.bandwidth() * 0.12}
                      width={band.bandwidth() * 1.24}
                      height={innerHeight}
                      rx={6}
                      className="ct-chart-selected"
                    />
                  )}
                  {spans[i]!.map((span, si) => {
                    if (!span) return null;
                    const top = yScale(Math.max(span.start, span.end));
                    const size = Math.abs(yScale(span.start) - yScale(span.end));
                    const isEmpty = !showAxes && size === 0;
                    return (
                      <rect
                        key={bars[si]!.key}
                        x={left + (group(isStacked ? "" : bars[si]!.key) ?? 0)}
                        y={isEmpty ? top - 4 : top}
                        width={group.bandwidth()}
                        height={isEmpty ? 4 : isStacked && size > 3 ? size - 2 : size}
                        rx={isStacked ? 2 : Math.min(4, group.bandwidth() / 2)}
                        fill={bars[si]!.colorAt?.(data[i]!) ?? bars[si]!.color}
                        className="ct-bar"
                        data-empty={isEmpty || undefined}
                        data-stacked={isStacked || undefined}
                        data-dimmed={active !== null && active !== i ? "" : undefined}
                      />
                    );
                  })}
                </Fragment>
              );
            })}
            {yScale.domain()[0]! < 0 && (
              <line x2={innerWidth} y1={zero} y2={zero} className="ct-chart-zero" />
            )}

            {overlay && isStepped && (
              <path
                d={steps(
                  data.map((d) => {
                    const v = overlay.y(d);
                    return v === null ? null : yScale(v);
                  }),
                  band.step(),
                  innerWidth,
                )}
                stroke={overlay.color}
                className="ct-line"
                data-dashed={overlay.isDashed || undefined}
                data-dimmed={tagValue === null ? undefined : ""}
              />
            )}
            {overlay && isStepped && tagValue !== null && (
              <>
                <line
                  x1={stepEnd}
                  x2={innerWidth}
                  y1={yScale(tagValue)}
                  y2={yScale(tagValue)}
                  className="ct-chart-connector"
                />
                <path
                  d={`M${stepEnd - band.step()} ${yScale(tagValue)}H${stepEnd}`}
                  stroke={overlay.color}
                  className="ct-line"
                />
              </>
            )}
            {overlay && !isStepped && (
              <LinePath
                data={data}
                defined={(d) => overlay.y(d) !== null}
                x={(d) => (band(x(d)) ?? 0) + band.bandwidth() / 2}
                y={(d) => yScale(overlay.y(d) ?? 0)}
                stroke={overlay.color}
                className="ct-line"
                data-dashed={overlay.isDashed || undefined}
              />
            )}

            {tagValue !== null && (
              <g
                className="ct-chart-tag"
                transform={`translate(${innerWidth + 2} ${yScale(tagValue)})`}
              >
                <path
                  d={`M0 0L8 -11H${tagWidth - 5}a3 3 0 0 1 3 3V8a3 3 0 0 1 -3 3H8Z`}
                />
                <text x={(tagWidth + 6) / 2} dy="0.35em" textAnchor="middle">
                  {tag}
                </text>
              </g>
            )}

            <g {...track((left) => Math.floor(left / band.step()))}>
              {keys.map((k) => (
                <rect
                  key={k}
                  x={(band(k) ?? 0) - (band.step() - band.bandwidth()) / 2}
                  width={band.step()}
                  height={innerHeight}
                  fill="transparent"
                  className="ct-chart-target"
                  data-selectable={canPick ? "" : undefined}
                  onClick={
                    canPick
                      ? () => {
                          pick(k);
                        }
                      : undefined
                  }
                />
              ))}
            </g>
          </Group>
        );
      }}
    </ChartShell>
  );
}

function steps(levels: (number | null)[], step: number, width: number) {
  const inset = (width - step * levels.length) / 2;
  return levels
    .map((level, i) => {
      if (level === null) return "";
      const left = i === 0 ? 0 : inset + i * step;
      const right = i === levels.length - 1 ? width : inset + (i + 1) * step;
      const isStart = i === 0 || levels[i - 1] === null;
      return `${isStart ? "M" : "L"}${left} ${level}H${right}`;
    })
    .join("");
}
