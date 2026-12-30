// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Canvas } from "./canvas";
import { redo, remember, startHistory, undo } from "./history";
import { routeBetween } from "./route";
import {
  type CanvasState,
  reduce,
  sidesBetween,
  startState,
  withArrow,
  withCopies,
  without,
} from "./state";
import {
  type CanvasShape,
  type CanvasValue,
  canvasToMarkdown,
  drawingFrom,
  freePlace,
  readCanvas,
} from "./value";

const shape = (id: string, more: Partial<CanvasShape> = {}): CanvasShape => ({
  id,
  shape: "box",
  x: 0,
  y: 0,
  width: 100,
  height: 50,
  text: id,
  color: "plain",
  ...more,
});
const value = (
  shapes: CanvasShape[],
  arrows: CanvasValue["arrows"] = [],
): CanvasValue => ({
  type: "canvas",
  shapes,
  arrows,
});
const arrow = (id: string, from: string, to: string, text = "") => ({
  id,
  from,
  to,
  text,
  line: "solid" as const,
});
const at = (state: CanvasState, id: string) =>
  (state.live ?? state.history.now).shapes.find((one) => one.id === id)!;

describe("readCanvas", () => {
  it("is empty for anything that isn't a canvas", () => {
    for (const wrong of [null, undefined, 3, "x", [], { shapes: 4, arrows: {} }])
      expect(readCanvas(wrong)).toEqual(value([]));
  });
  it("fills in what an agent left out", () => {
    const { shapes, arrows } = readCanvas({
      shapes: [{ id: "a", shape: "note", text: "Hi" }, { id: "b" }],
      arrows: [{ id: "c", from: "a", to: "b" }],
    });
    expect(shapes[0]).toMatchObject({ width: 180, height: 144, color: "yellow" });
    expect(shapes[1]).toMatchObject({ shape: "box", text: "", x: 0 });
    expect(arrows).toEqual([arrow("c", "a", "b")]);
  });
  it("leaves out arrows to nowhere, repeated ids and broken numbers", () => {
    const read = readCanvas({
      shapes: [shape("a", { x: Infinity, width: -5 }), shape("a"), { text: "no id" }],
      arrows: [arrow("1", "a", "gone"), arrow("2", "a", "a")],
    });
    expect(read.shapes).toEqual([shape("a", { width: 1 })]);
    expect(read.arrows).toEqual([]);
  });
  it("gives back what it was given", () => {
    const saved = value(
      [shape("a"), shape("b", { x: 300 })],
      [arrow("c", "a", "b", "then")],
    );
    expect(readCanvas(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });
});

describe("canvasToMarkdown", () => {
  it("lists what's in each section, then the arrows", () => {
    const saved = value(
      [
        shape("s", {
          shape: "section",
          text: "Kitchen",
          x: 200,
          width: 400,
          height: 400,
        }),
        shape("Sink", { x: 220, y: 40 }),
        shape("Loose"),
        shape("t", { shape: "card", text: "Fix tap", href: "/quest/1", x: 220, y: 200 }),
        shape("p", { shape: "image", text: "", href: "sandbox:a/b.webp", y: 200 }),
      ],
      [arrow("1", "Loose", "Sink", "then"), arrow("2", "Sink", "p")],
    );
    expect(canvasToMarkdown(saved)).toBe(
      "- Loose\n- ![](sandbox:a/b.webp)\n\n## Kitchen\n\n- Sink\n- [Fix tap](/quest/1)\n\n## Arrows\n\n- Loose → Sink: then\n- Sink → Image",
    );
  });
  it("is empty for an empty canvas", () => expect(canvasToMarkdown(value([]))).toBe(""));
});

describe("moving", () => {
  const start = () =>
    startState(
      value([
        shape("s", { shape: "section", width: 400, height: 400 }),
        shape("in", { x: 50, y: 50 }),
        shape("out", { x: 900 }),
      ]),
    );
  const move = (id: string, x: number, y: number, dragging: boolean) => ({
    id,
    type: "position" as const,
    position: { x, y },
    dragging,
  });
  it("carries what's inside a section, and remembers one step", () => {
    let state = reduce(start(), { do: "move", changes: [move("s", 10, 0, true)] });
    state = reduce(state, { do: "move", changes: [move("s", 100, 20, true)] });
    expect(at(state, "in")).toMatchObject({ x: 150, y: 70 });
    expect(state.history.past).toHaveLength(0);
    state = reduce(state, { do: "move", changes: [move("s", 100, 20, false)] });
    expect(at(state, "in")).toMatchObject({ x: 150, y: 70 });
    expect(at(state, "out").x).toBe(900);
    expect(state.live).toBeNull();
    expect(state.history.past).toHaveLength(1);
    expect(at(reduce(state, { do: "undo" }), "in")).toMatchObject({ x: 50, y: 50 });
  });
  it("doesn't carry anything while a section is resized", () => {
    const state = reduce(start(), {
      do: "move",
      changes: [
        move("s", -40, 0, false),
        {
          id: "s",
          type: "dimensions",
          dimensions: { width: 440, height: 400 },
          resizing: false,
        },
      ],
    });
    expect(at(state, "s")).toMatchObject({ x: -40, width: 440 });
    expect(at(state, "in").x).toBe(50);
  });
  it("ignores the browser measuring shapes, and a press that moves nothing", () => {
    const before = start();
    const measured = {
      id: "in",
      type: "dimensions" as const,
      dimensions: { width: 3, height: 3 },
    };
    expect(reduce(before, { do: "move", changes: [measured] })).toBe(before);
    const pressed = reduce(before, { do: "move", changes: [move("in", 50, 50, false)] });
    expect(pressed.history).toBe(before.history);
  });
});

describe("history", () => {
  const [a, b, c] = ["a", "b", "c"].map((id) => value([shape(id)])) as [
    CanvasValue,
    CanvasValue,
    CanvasValue,
  ];
  it("undoes typing in one go, and goes forward again", () => {
    const typed = remember(remember(startHistory(a), b, "x"), c, "x");
    expect(undo(typed).now).toBe(a);
    expect(redo(undo(typed)).now).toBe(c);
    expect(undo(startHistory(a)).now).toBe(a);
  });
  it("forgets the way forward after a new change", () =>
    expect(remember(undo(remember(startHistory(a), b, null)), c, null).next).toEqual([]));
});

describe("arrows and copies", () => {
  const saved = value(
    [shape("a"), shape("b", { x: 300 }), shape("d", { y: 400 })],
    [arrow("c", "a", "b")],
  );
  it("joins two shapes once", () => {
    expect(withArrow(saved, "a", "b")).toBe(saved);
    expect(withArrow(saved, "a", "a")).toBe(saved);
    expect(withArrow(saved, "b", "a").arrows).toHaveLength(2);
  });
  it("copies the arrows between what's copied", () => {
    const both = withCopies(saved, saved.shapes.slice(0, 2), saved.arrows);
    expect(both.value.arrows).toHaveLength(2);
    expect(both.value.arrows[1]!.from).toBe(both.value.shapes[3]!.id);
    expect(
      withCopies(saved, saved.shapes.slice(0, 1), saved.arrows).value.arrows,
    ).toHaveLength(1);
  });
  it("takes a shape's arrows with it", () =>
    expect(without(saved, new Set(["a"]))).toEqual(value(saved.shapes.slice(1))));
  it("goes around a shape that's in the way", () => {
    const at = (id: string, x: number, y = 0) =>
      ({ ...saved.shapes[0]!, id, x, y, width: 100, height: 60 }) as CanvasShape;
    const [a, b, c] = [at("a", 0), at("b", 200), at("c", 400)];
    expect(routeBetween(c, a, [a, c]).sides).toEqual(["left", "right"]);
    expect(routeBetween(c, a, [a, b, c]).sides).toEqual(["bottom", "bottom"]);
    const below = at("d", 0, 200);
    expect(routeBetween(c, below, [a, b, c, below]).sides).toEqual(["bottom", "right"]);
  });
  it("leaves from the side that faces the other shape", () => {
    expect(sidesBetween(saved.shapes[0]!, saved.shapes[1]!)).toEqual(["right", "left"]);
    expect(sidesBetween(saved.shapes[2]!, saved.shapes[0]!)).toEqual(["top", "bottom"]);
  });
});

it("puts a new shape where nothing is in the way", () => {
  const size = { width: 100, height: 50 };
  const shapes: CanvasShape[] = [];
  for (let i = 0; i < 12; i++)
    shapes.push(shape(String(i), freePlace(shapes, size, { x: 0, y: 0 })));
  expect(new Set(shapes.map(({ x, y }) => `${x},${y}`)).size).toBe(12);
});

it("keeps a drawing from its own corner", () =>
  expect(
    drawingFrom([
      [10, 20],
      [11, 20],
      [40, 60],
    ]),
  ).toEqual({
    x: 10,
    y: 20,
    width: 30,
    height: 40,
    points: [
      [0, 0],
      [30, 40],
    ],
  }));

it("keeps the shape of a line drawn slowly", () => {
  const slow = Array.from({ length: 101 }, (_, i): [number, number] => [i, 0]);
  expect(drawingFrom(slow).points.length).toBeGreaterThan(30);
});

it("shows its shapes, and says nothing until something changes", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const onChange = vi.fn();
  render(
    <Canvas
      aria-label="Plan"
      defaultValue={value([shape("Sink")])}
      onChange={onChange}
    />,
  );
  expect(screen.getByRole("group", { name: "Plan" })).toBeDefined();
  expect(screen.getByText("Sink")).toBeDefined();
  expect(onChange).not.toHaveBeenCalled();
});
