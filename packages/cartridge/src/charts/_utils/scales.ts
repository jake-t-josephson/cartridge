/** Keep every nth label so they never overlap. The last one always stays. */
export function thinLabels<T>(labels: T[], width: number, minGap = 48): T[] {
  const step = Math.max(1, Math.ceil((labels.length * minGap) / Math.max(1, width)));
  return labels.filter((_, i) => (labels.length - 1 - i) % step === 0);
}

/** The start of a name that has room for only so many letters. */
export const shorten = (name: string, room: number) =>
  name.length <= room ? name : `${name.slice(0, Math.max(1, room - 1)).trimEnd()}…`;

/** A y domain that always includes zero, with a little headroom. */
export function domainWithZero(values: number[]): [number, number] {
  const finite = values.filter(Number.isFinite);
  const min = Math.min(0, ...finite);
  const max = Math.max(0, ...finite);
  if (min === max) return [0, 1];
  const pad = (max - min) * 0.08;
  return [min < 0 ? min - pad : 0, max > 0 ? max + pad : 0];
}

/** Index of the value closest to `target`. */
export function nearestIndex(values: number[], target: number): number {
  let best = 0;
  values.forEach((v, i) => {
    if (Math.abs(v - target) < Math.abs((values[best] ?? 0) - target)) best = i;
  });
  return best;
}
