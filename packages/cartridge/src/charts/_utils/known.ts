/** The value, or null when there is none to draw. */
export const known = (value: number | null | undefined) =>
  Number.isFinite(value) ? (value as number) : null;
