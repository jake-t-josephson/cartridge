import type { Tone } from "../../vocabulary";
import { chartColor } from "./chart-colors";
import { known } from "./known";

/** One set of values in a chart. The same shape for bars and lines. */
export interface ChartSeries<D> {
  /** Unique within the chart */
  key: string;
  /** Shown in the legend and the readout */
  label: string;
  /** Null leaves a gap */
  y: (d: D) => number | null;
  /** A CSS colour. Defaults to the next chart colour. */
  color?: string;
  /** Lines only: for a target, a forecast or last year */
  isDashed?: boolean;
  /** A colour for each point or bar, such as another one above a limit. A line blends in between. */
  colorAt?: (d: D) => string;
  /** Lines only: a label on the last value, such as "$40 under" */
  callout?: { label: string; tone?: Tone };
}

export type ColoredSeries<D> = ChartSeries<D> & { color: string };

/** `series`, or the one-series shortcut `y`, with colours filled in. */
export function resolveSeries<D>(
  series: ChartSeries<D>[] | undefined,
  y: ChartSeries<D>["y"] | undefined,
): ColoredSeries<D>[] {
  const list: ChartSeries<D>[] = series ?? (y ? [{ key: "value", label: "", y }] : []);
  return list.map((s, i) => ({
    ...s,
    y: (d) => known(s.y(d)),
    color: s.color ?? chartColor(i),
  }));
}
