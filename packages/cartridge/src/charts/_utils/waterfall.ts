import { known } from "./known";

export interface WaterfallStep {
  label: string;
  /** The change this step makes. Ignored for totals. */
  value?: number;
  /** Draw a bar from zero to the running total here. */
  isTotal?: boolean;
}

export interface WaterfallBar {
  label: string;
  kind: "total" | "up" | "down";
  /** What to print: the change, or the running total */
  amount: number;
  start: number;
  end: number;
}

/** Turns steps into floating bars. */
export function waterfallBars(steps: WaterfallStep[]): WaterfallBar[] {
  let running = 0;
  return steps.map(({ label, value: change, isTotal }) => {
    const value = known(change) ?? 0;
    if (isTotal) return { label, kind: "total", amount: running, start: 0, end: running };
    const start = running;
    running += value;
    return { label, kind: value < 0 ? "down" : "up", amount: value, start, end: running };
  });
}
