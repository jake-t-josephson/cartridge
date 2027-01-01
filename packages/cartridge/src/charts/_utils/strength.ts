/** How strong the colour of a box in a heatmap is. The most, 40%, keeps words on it readable. */
export function strengthOf(value: number | null, biggest: number): string {
  const share =
    biggest > 0 ? Math.sqrt(Math.min(1, Math.max(0, value ?? 0) / biggest)) : 0;
  return `${Math.round(10 + share * 30)}%`;
}
