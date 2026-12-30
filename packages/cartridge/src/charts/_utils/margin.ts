export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const DEFAULT_MARGIN: Margin = { top: 12, right: 24, bottom: 40, left: 56 };
export const COMPACT_MARGIN: Margin = { top: 8, right: 8, bottom: 28, left: 44 };
export const SPARKLINE_MARGIN: Margin = { top: 2, right: 2, bottom: 2, left: 2 };

const CHAR_WIDTH = 7;

/** Room for the longest words on the axis at the side */
export const axisMargin = (words: string[]) =>
  Math.max(
    DEFAULT_MARGIN.left,
    Math.max(0, ...words.map((word) => word.length)) * CHAR_WIDTH + 12,
  );

export function innerDims(
  width: number,
  height: number,
  margin: Margin,
): { innerWidth: number; innerHeight: number } {
  return {
    innerWidth: Math.max(0, width - margin.left - margin.right),
    innerHeight: Math.max(0, height - margin.top - margin.bottom),
  };
}
