import { type Position, getSmoothStepPath } from "@xyflow/react";
import { type Side, sidesBetween } from "./state";
import type { CanvasShape, CanvasValue } from "./value";

export interface Route {
  sides: [Side, Side];
  offset: number;
}

type Point = { x: number; y: number };

const CORNERS: [Side, Side][] = [
  ["bottom", "right"],
  ["bottom", "left"],
  ["top", "right"],
  ["top", "left"],
  ["right", "top"],
  ["left", "top"],
  ["right", "bottom"],
  ["left", "bottom"],
];
const LOOPS: [Side, Side][] = [
  ["bottom", "bottom"],
  ["right", "right"],
  ["top", "top"],
  ["left", "left"],
];

const isInLine = (from: CanvasShape, to: CanvasShape) =>
  (from.y < to.y + to.height && to.y < from.y + from.height) ||
  (from.x < to.x + to.width && to.x < from.x + from.width);

const waysAround = (from: CanvasShape, to: CanvasShape): Route[] =>
  (isInLine(from, to) ? [...LOOPS, ...CORNERS] : [...CORNERS, ...LOOPS]).flatMap(
    (sides) => [24, 60].map((offset) => ({ sides, offset })),
  );

const edgeOf = ({ x, y, width, height }: CanvasShape, side: Side): Point => ({
  x: side === "left" ? x : side === "right" ? x + width : x + width / 2,
  y: side === "top" ? y : side === "bottom" ? y + height : y + height / 2,
});

function cornersOf(
  from: CanvasShape,
  to: CanvasShape,
  { sides, offset }: Route,
): Point[] {
  const start = edgeOf(from, sides[0]);
  const end = edgeOf(to, sides[1]);
  const [path] = getSmoothStepPath({
    sourceX: start.x,
    sourceY: start.y,
    targetX: end.x,
    targetY: end.y,
    sourcePosition: sides[0] as Position,
    targetPosition: sides[1] as Position,
    borderRadius: 0,
    offset,
  });
  const numbers = (path.match(/-?\d+(\.\d+)?(e-?\d+)?/g) ?? []).map(Number);
  return numbers.flatMap((x, index) =>
    index % 2 === 0 ? [{ x, y: numbers[index + 1]! }] : [],
  );
}

function crosses(a: Point, b: Point, { x, y, width, height }: CanvasShape, room: number) {
  return (
    Math.max(a.x, b.x) > x - room &&
    Math.min(a.x, b.x) < x + width + room &&
    Math.max(a.y, b.y) > y - room &&
    Math.min(a.y, b.y) < y + height + room
  );
}

export function routesOf({ shapes, arrows }: CanvasValue) {
  const byId = new Map(shapes.map((shape) => [shape.id, shape]));
  return new Map(
    arrows.flatMap((arrow) => {
      const from = byId.get(arrow.from);
      const to = byId.get(arrow.to);
      if (!from || !to) return [];
      return [[arrow.id, { from, to, route: routeBetween(from, to, shapes) }] as const];
    }),
  );
}

/** Joins the sides that face each other, unless another shape is in the way and a way around isn't. */
export function routeBetween(
  from: CanvasShape,
  to: CanvasShape,
  shapes: CanvasShape[],
): Route {
  const direct: Route = { sides: sidesBetween(from, to), offset: 20 };
  const others = shapes.filter(
    ({ id, shape }) =>
      id !== from.id && id !== to.id && !["section", "drawing"].includes(shape),
  );
  const cost = (route: Route) => {
    const corners = cornersOf(from, to, route);
    const lines = corners
      .slice(1)
      .map((corner, index) => [corners[index]!, corner] as const);
    const hits = (shape: CanvasShape, room: number) =>
      lines.some(([a, b]) => crosses(a, b, shape, room));
    const ends = Number(hits(from, -4)) + Number(hits(to, -4));
    return others.filter((shape) => hits(shape, 4)).length + ends;
  };
  let best = direct;
  let least = cost(direct);
  if (least === 0) return direct;
  for (const route of waysAround(from, to)) {
    if (least === 0) break;
    const next = cost(route);
    if (next < least) [best, least] = [route, next];
  }
  return best;
}
