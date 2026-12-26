export interface StackPart {
  start: number;
  end: number;
}

/** Piles values up from zero, negatives downwards. Null stays null. */
export function stackValues(values: (number | null)[]): (StackPart | null)[] {
  let up = 0;
  let down = 0;
  return values.map((v) => {
    if (v === null) return null;
    const start = v < 0 ? down : up;
    const end = start + v;
    if (v < 0) down = end;
    else up = end;
    return { start, end };
  });
}
