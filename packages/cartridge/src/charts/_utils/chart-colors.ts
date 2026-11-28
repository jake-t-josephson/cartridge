/** CSS variable references for the 8-slot categorical palette. */
export const CHART_COLORS = [
  "var(--ct-chart-1)",
  "var(--ct-chart-2)",
  "var(--ct-chart-3)",
  "var(--ct-chart-4)",
  "var(--ct-chart-5)",
  "var(--ct-chart-6)",
  "var(--ct-chart-7)",
  "var(--ct-chart-8)",
] as const;

/** Returns the CSS variable for a series by index (wraps after 8). */
export function chartColor(index: number): string {
  return CHART_COLORS[index % CHART_COLORS.length] ?? "var(--ct-chart-1)";
}

export const CHART_GRID = "var(--ct-chart-grid)";
export const CHART_AXIS = "var(--ct-chart-axis)";
export const CHART_MUTED = "var(--ct-chart-muted)";
