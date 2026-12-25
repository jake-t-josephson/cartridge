import { Fragment } from "react";
import { LinePath } from "@visx/shape";
import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import type { ChartFrameRenderProps } from "../chart-frame/chart-frame";
import { ChartShell } from "../chart-shell/chart-shell";
import { chartColor, CHART_AXIS, CHART_GRID } from "../_utils/chart-colors";
import { domainWithZero, thinLabels } from "../_utils/scales";

export interface ComboSeries<D> {
  key: string;
  label: string;
  /** Null leaves a gap */
  y: (d: D) => number | null;
  color?: string;
}

export interface ComboChartProps<D> {
  data: D[];
  /** X accessor — returns a unique category string, such as "2026-12" */
  x: (d: D) => string;
  /** One to four series, drawn side by side */
  bars: ComboSeries<D>[];
  /** Drawn over the bars on the same axis */
  line?: ComboSeries<D>;
  /** Draw the line as a level across each category. For limits such as a budget. */
  step?: boolean;
  height?: number;
  label?: string;
  formatX?: (v: string) => string;
  formatY?: (v: number) => string;
  /** Exact value in the readout. Defaults to `formatY`. */
  formatValue?: (v: number) => string;
  /** Category in the readout. Defaults to `formatX`. */
  formatTitle?: (v: string) => string;
  numTicksY?: number;
  /** The category to mark as selected */
  selected?: string;
  /** Makes categories selectable by click, or by arrow keys and Enter */
  onSelect?: (x: string) => void;
}

/** Bars side by side in each category, with an optional line. Handles negative values. */
export function ComboChart<D>({
  data,
  x,
  bars,
  line,
  step = false,
  height = 260,
  label,
  formatX = String,
  formatY = String,
  formatValue = formatY,
  formatTitle = formatX,
  numTicksY = 4,
  selected,
  onSelect,
}: ComboChartProps<D>) {
  const barList = bars.map((s, i) => ({ ...s, color: s.color ?? chartColor(i) }));
  const lineSeries = line && { ...line, color: line.color ?? "var(--ct-fg)" };
  const keys = data.map(x);

  const scales = ({ innerWidth, innerHeight }: ChartFrameRenderProps) => {
    const values = [...barList, ...(lineSeries ? [lineSeries] : [])].flatMap((s) => data.map((d) => s.y(d) ?? 0));
    const band = scaleBand({ domain: keys, range: [0, innerWidth], padding: 0.25 });
    return {
      band,
      group: scaleBand({ domain: barList.map((s) => s.key), range: [0, band.bandwidth()], padding: 0.08 }),
      yScale: scaleLinear({ domain: domainWithZero(values), range: [innerHeight, 0], nice: true }),
    };
  };

  return (
    <ChartShell
      label={label}
      height={height}
      count={data.length}
      legend={barList.length + (lineSeries ? 1 : 0) > 1 ? [...barList, ...(lineSeries ? [lineSeries] : [])] : undefined}
      onSelect={onSelect && ((i) => onSelect(keys[i]!))}
      readout={(i) => ({
        title: formatTitle(keys[i]!),
        rows: [...barList, ...(lineSeries ? [lineSeries] : [])].map((s) => {
          const v = s.y(data[i]!);
          return { label: s.label, value: v === null ? "—" : formatValue(v), color: s.color };
        }),
      })}
      anchor={(i, frame) => {
        const { band, yScale } = scales(frame);
        return {
          x: (band(keys[i]!) ?? 0) + band.bandwidth() / 2,
          y: yScale(Math.max(0, ...barList.map((s) => s.y(data[i]!) ?? 0))),
        };
      }}
    >
      {({ active, setActive, ...frame }) => {
        const { innerWidth, innerHeight, margin } = frame;
        const { band, group, yScale } = scales(frame);
        const zero = yScale(0);

        return (
          <Group left={margin.left} top={margin.top}>
            <GridRows scale={yScale} width={innerWidth} numTicks={numTicksY} className="ct-chart-grid" stroke={CHART_GRID} />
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
              tickValues={thinLabels(keys, innerWidth)}
              tickFormat={(v) => formatX(String(v))}
            />
            {data.map((d, i) => {
              const left = band(keys[i]!) ?? 0;
              return (
                <Fragment key={keys[i]}>
                  {keys[i] === selected && (
                    <rect
                      x={left - band.bandwidth() * 0.12}
                      width={band.bandwidth() * 1.24}
                      height={innerHeight}
                      rx={6}
                      className="ct-chart-selected"
                    />
                  )}
                  {barList.map((s) => {
                    const v = s.y(d);
                    if (v === null) return null;
                    const top = Math.min(zero, yScale(v));
                    return (
                      <rect
                        key={s.key}
                        x={left + (group(s.key) ?? 0)}
                        y={top}
                        width={group.bandwidth()}
                        height={Math.abs(yScale(v) - zero)}
                        rx={Math.min(4, group.bandwidth() / 2)}
                        fill={s.color}
                        className="ct-bar"
                        data-dimmed={active !== null && active !== i ? "" : undefined}
                      />
                    );
                  })}
                </Fragment>
              );
            })}
            {yScale.domain()[0]! < 0 && <line x2={innerWidth} y1={zero} y2={zero} className="ct-chart-zero" />}

            {lineSeries && step &&
              data.map((d, i) => {
                const v = lineSeries.y(d);
                const left = band(keys[i]!) ?? 0;
                return v === null ? null : (
                  <line
                    key={keys[i]}
                    x1={left - band.bandwidth() * 0.1}
                    x2={left + band.bandwidth() * 1.1}
                    y1={yScale(v)}
                    y2={yScale(v)}
                    stroke={lineSeries.color}
                    className="ct-line"
                  />
                );
              })}
            {lineSeries && !step && (
              <LinePath
                data={data}
                defined={(d) => lineSeries.y(d) !== null}
                x={(d) => (band(x(d)) ?? 0) + band.bandwidth() / 2}
                y={(d) => yScale(lineSeries.y(d) ?? 0)}
                stroke={lineSeries.color}
                className="ct-line"
              />
            )}

            {/* Full-height targets, so a short bar is as easy to hit as a tall one. */}
            {keys.map((k, i) => (
              <rect
                key={k}
                x={(band(k) ?? 0) - (band.step() - band.bandwidth()) / 2}
                width={band.step()}
                height={innerHeight}
                fill="transparent"
                className="ct-chart-target"
                data-selectable={onSelect ? "" : undefined}
                onMouseEnter={() => setActive(i)}
                onClick={onSelect && (() => onSelect(k))}
              />
            ))}
          </Group>
        );
      }}
    </ChartShell>
  );
}
