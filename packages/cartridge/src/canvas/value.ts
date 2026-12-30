import { addressFor } from "../editor/markdown-text";

export const CANVAS_COLORS = [
  "plain",
  "yellow",
  "orange",
  "red",
  "magenta",
  "violet",
  "blue",
  "cyan",
  "green",
] as const;
export type CanvasColor = (typeof CANVAS_COLORS)[number];

export const CANVAS_SHAPES = [
  "note",
  "box",
  "rounded",
  "oval",
  "diamond",
  "text",
  "section",
  "card",
  "image",
  "drawing",
] as const;
export type CanvasShapeName = (typeof CANVAS_SHAPES)[number];

/** One thing on a canvas. Its place is its top left corner. */
export interface CanvasShape {
  id: string;
  shape: CanvasShapeName;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: CanvasColor;
  /** What a `card` opens, or the address of an `image` */
  href?: string;
  /** The line of a `drawing`, from its own corner */
  points?: [number, number][];
}

/** Joins two shapes, and stays joined when they move. */
export interface CanvasArrow {
  id: string;
  from: string;
  to: string;
  text: string;
  line: "solid" | "dashed";
}

/** What a `Canvas` holds. Plain JSON, so it can be saved, or written by an agent. */
export interface CanvasValue {
  type: "canvas";
  shapes: CanvasShape[];
  arrows: CanvasArrow[];
}

export const SIZES: Record<CanvasShapeName, { width: number; height: number }> = {
  note: { width: 180, height: 144 },
  box: { width: 180, height: 84 },
  rounded: { width: 180, height: 84 },
  oval: { width: 180, height: 96 },
  diamond: { width: 204, height: 132 },
  text: { width: 216, height: 36 },
  section: { width: 480, height: 324 },
  card: { width: 264, height: 72 },
  image: { width: 324, height: 216 },
  drawing: { width: 100, height: 100 },
};

const MAX_SIZE = 20_000;
const MAX_PLACE = 1_000_000;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const number = (value: unknown, otherwise: number, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.round(value)))
    : otherwise;
const oneOf = <T extends string>(value: unknown, choices: readonly T[], otherwise: T) =>
  choices.includes(value as T) ? (value as T) : otherwise;
const listOf = (value: unknown) => (Array.isArray(value) ? value : []).filter(isRecord);
const textOf = (value: unknown) => (typeof value === "string" ? value : "");

function pointsOf(value: unknown): [number, number][] {
  return (Array.isArray(value) ? value : []).flatMap((point) =>
    Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)
      ? [[Number(point[0]), Number(point[1])] as [number, number]]
      : [],
  );
}

/** Makes a safe `CanvasValue` from anything, such as saved JSON. What it can't use is left out. */
export function readCanvas(value: unknown): CanvasValue {
  const source = isRecord(value) ? value : {};
  const shapes = new Map<string, CanvasShape>();
  for (const item of listOf(source.shapes)) {
    const id = textOf(item.id);
    if (!id || shapes.has(id)) continue;
    const shape = oneOf(item.shape, CANVAS_SHAPES, "box");
    const points = pointsOf(item.points);
    if (shape === "drawing" && points.length < 2) continue;
    const href = textOf(item.href);
    shapes.set(id, {
      id,
      shape,
      x: number(item.x, 0, -MAX_PLACE, MAX_PLACE),
      y: number(item.y, 0, -MAX_PLACE, MAX_PLACE),
      width: number(item.width, SIZES[shape].width, 1, MAX_SIZE),
      height: number(item.height, SIZES[shape].height, 1, MAX_SIZE),
      text: textOf(item.text),
      color: oneOf(item.color, CANVAS_COLORS, shape === "note" ? "yellow" : "plain"),
      ...(href && { href }),
      ...(shape === "drawing" && { points }),
    });
  }
  const arrows = new Map<string, CanvasArrow>();
  for (const item of listOf(source.arrows)) {
    const { id, from, to } = item;
    if (typeof id !== "string" || !id || arrows.has(id) || from === to) continue;
    if (!shapes.has(textOf(from)) || !shapes.has(textOf(to))) continue;
    arrows.set(id, {
      id,
      from: textOf(from),
      to: textOf(to),
      text: textOf(item.text),
      line: oneOf(item.line, ["solid", "dashed"] as const, "solid"),
    });
  }
  return { type: "canvas", shapes: [...shapes.values()], arrows: [...arrows.values()] };
}

export const contains = (section: CanvasShape, shape: CanvasShape) =>
  section.id !== shape.id &&
  shape.x >= section.x &&
  shape.y >= section.y &&
  shape.x + shape.width <= section.x + section.width &&
  shape.y + shape.height <= section.y + section.height;

const inReadingOrder = (a: CanvasShape, b: CanvasShape) =>
  Math.round(a.y / 60) - Math.round(b.y / 60) || a.x - b.x;

const oneLine = (text: string) => text.trim().replace(/\s+/g, " ");
const label = (text: string) =>
  oneLine(text)
    .replace(/[[\]\\*`<~]|(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, "\\$&")
    .replace(/^(?:#{1,6}|[-+>])(?=\s|$)|^>/, "\\$&")
    .replace(/^(\d{1,9})(?=[.)](?:\s|$))/, "$1\\");

const NAMES: Partial<Record<CanvasShapeName, string>> = {
  image: "Image",
  drawing: "Drawing",
};

function lineFor({ shape, text, href }: CanvasShape) {
  const words = label(text);
  if (shape === "image") return href ? `![${words}](${addressFor(href)})` : "";
  if (shape === "drawing") return words || "Drawing";
  if (shape === "card")
    return href ? `[${words || label(href)}](${addressFor(href)})` : words;
  return words;
}

/** Puts a canvas into words, for search and for agents: what's in each section, then what each arrow joins. */
export function canvasToMarkdown({ shapes, arrows }: CanvasValue): string {
  const sections = shapes.filter(({ shape }) => shape === "section").sort(inReadingOrder);
  const others = shapes.filter(({ shape }) => shape !== "section").sort(inReadingOrder);
  const listed = (group: CanvasShape[]) =>
    group
      .map(lineFor)
      .filter(Boolean)
      .map((line) => `- ${line}`)
      .join("\n");
  const smallest = (shape: CanvasShape) =>
    sections
      .filter((section) => contains(section, shape))
      .sort((a, b) => a.width * a.height - b.width * b.height)[0];
  const home = new Map(others.map((shape) => [shape.id, smallest(shape)?.id]));
  const byId = new Map(shapes.map((shape) => [shape.id, shape]));
  const name = (id: string) => {
    const shape = byId.get(id);
    if (!shape) return "";
    return label(shape.text) || (NAMES[shape.shape] ?? "Untitled");
  };
  return [
    listed(others.filter(({ id }) => !home.get(id))),
    ...sections.map((section) =>
      [
        `## ${label(section.text) || "Section"}`,
        listed(others.filter(({ id }) => home.get(id) === section.id)),
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
    arrows.length > 0 &&
      `## Arrows\n\n${arrows
        .map(
          ({ from, to, text }) =>
            `- ${name(from)} → ${name(to)}${text.trim() ? `: ${label(text)}` : ""}`,
        )
        .join("\n")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Whether nothing is on it yet. */
export const isCanvasEmpty = (value: CanvasValue) => value.shapes.length === 0;

const GAP = 24;
const snap = (value: number) => Math.round(value / 12) * 12;

const overlaps = (a: Omit<CanvasShape, "id">, b: CanvasShape) =>
  a.x < b.x + b.width + GAP / 2 &&
  b.x < a.x + a.width + GAP / 2 &&
  a.y < b.y + b.height + GAP / 2 &&
  b.y < a.y + a.height + GAP / 2;

export function freePlace(
  shapes: CanvasShape[],
  size: { width: number; height: number },
  center: { x: number; y: number },
) {
  const first = { x: center.x - size.width / 2, y: center.y - size.height / 2 };
  const taken = shapes.filter(({ shape }) => shape !== "section");
  for (let ring = 0; ring < 12; ring++)
    for (const [across, down] of ring === 0 ? [[0, 0]] : around(ring)) {
      const place = {
        x: snap(first.x + across! * (size.width + GAP)),
        y: snap(first.y + down! * (size.height + GAP)),
      };
      const next = { ...size, ...place } as CanvasShape;
      if (!taken.some((shape) => overlaps(next, shape))) return place;
    }
  return { x: snap(first.x), y: snap(first.y) };
}

function around(ring: number) {
  const places: [number, number][] = [];
  for (let down = -ring; down <= ring; down++)
    for (let across = -ring; across <= ring; across++)
      if (Math.max(Math.abs(across), Math.abs(down)) === ring)
        places.push([across, down]);
  return places.sort(
    ([a, b], [c, d]) =>
      Math.abs(a) + Math.abs(b) * 1.1 - (Math.abs(c) + Math.abs(d) * 1.1) ||
      c - a ||
      d - b,
  );
}

export function thin(points: [number, number][], distance = 3): [number, number][] {
  const kept: [number, number][] = [];
  points.forEach((point, index) => {
    const last = kept.at(-1);
    const isEnd = !last || index === points.length - 1;
    if (isEnd || Math.hypot(point[0] - last[0], point[1] - last[1]) >= distance)
      kept.push(point);
  });
  return kept;
}

export function drawingFrom(points: [number, number][]) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.max(1, Math.round(Math.max(...xs) - x)),
    height: Math.max(1, Math.round(Math.max(...ys) - y)),
    points: thin(points).map(([px, py]): [number, number] => [
      Math.round(px - x),
      Math.round(py - y),
    ]),
  };
}

export function pathThrough(points: [number, number][]) {
  const [first, ...rest] = points;
  if (!first) return "";
  const last = rest.at(-1) ?? first;
  const curves = rest.slice(0, -1).map(([x, y], index) => {
    const next = rest[index + 1]!;
    return `Q${x} ${y} ${(x + next[0]) / 2} ${(y + next[1]) / 2}`;
  });
  return [`M${first[0]} ${first[1]}`, ...curves, `L${last[0]} ${last[1]}`].join("");
}
