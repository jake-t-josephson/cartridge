export interface Tile {
  /** Position of this item in the input */
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Squarified treemap layout (Bruls, Huizing and van Wijk): fills the box with one
 * rectangle per value, area in proportion, keeping them close to square.
 * Zero and negative values get no tile.
 */
export function squarify(values: number[], width: number, height: number): Tile[] {
  const items = values
    .map((value, index) => ({ value, index }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = items.reduce((s, d) => s + d.value, 0);
  if (total <= 0 || width <= 0 || height <= 0) return [];

  const areas = items.map((d) => ({
    index: d.index,
    area: (d.value / total) * width * height,
  }));
  const tiles: Tile[] = [];
  let box = { x: 0, y: 0, width, height };

  const worst = (row: number[], side: number) => {
    const sum = row.reduce((a, b) => a + b, 0);
    return Math.max(
      (side ** 2 * Math.max(...row)) / sum ** 2,
      sum ** 2 / (side ** 2 * Math.min(...row)),
    );
  };

  for (let i = 0; i < areas.length;) {
    const side = Math.min(box.width, box.height);
    const row = [areas[i]!];
    while (i + row.length < areas.length) {
      const current = row.map((r) => r.area);
      const next = areas[i + row.length]!;
      if (worst([...current, next.area], side) > worst(current, side)) break;
      row.push(next);
    }

    const depth = row.reduce((s, r) => s + r.area, 0) / side;
    let offset = 0;
    for (const { index, area } of row) {
      const length = area / depth;
      tiles.push(
        box.width >= box.height
          ? { index, x: box.x, y: box.y + offset, width: depth, height: length }
          : { index, x: box.x + offset, y: box.y, width: length, height: depth },
      );
      offset += length;
    }
    box =
      box.width >= box.height
        ? { ...box, x: box.x + depth, width: box.width - depth }
        : { ...box, y: box.y + depth, height: box.height - depth };
    i += row.length;
  }
  return tiles;
}
