import type { EdgeChange, NodeChange } from "@xyflow/react";
import { type History, redo, remember, startHistory, undo } from "./history";
import {
  type CanvasArrow,
  type CanvasShape,
  type CanvasValue,
  contains,
  readCanvas,
} from "./value";

export interface CanvasState {
  history: History;
  live: CanvasValue | null;
  selected: ReadonlySet<string>;
  editing: string | null;
}

export type CanvasAction =
  | { do: "move"; changes: NodeChange[] }
  | { do: "pickArrows"; changes: EdgeChange[] }
  | {
      do: "set";
      /** From the newest value, when it isn't known yet, such as after an upload */
      value: CanvasValue | ((now: CanvasValue) => CanvasValue);
      selected?: string[];
      editing?: string | null;
      /** Leaves someone who is writing alone */
      isQuiet?: boolean;
    }
  | { do: "write"; id: string; text: string; height?: number }
  | { do: "select"; ids: string[] }
  | { do: "edit"; id: string | null }
  | { do: "undo" }
  | { do: "redo" };

export const startState = (value: unknown): CanvasState => ({
  history: startHistory(readCanvas(value)),
  live: null,
  selected: new Set(),
  editing: null,
});

export const valueIn = ({ live, history }: CanvasState) => live ?? history.now;

const isSame = (a: CanvasValue, b: CanvasValue) =>
  JSON.stringify(a) === JSON.stringify(b);

function pick(selected: ReadonlySet<string>, changes: (NodeChange | EdgeChange)[]) {
  const next = new Set(selected);
  for (const change of changes)
    if (change.type === "select")
      if (change.selected) next.add(change.id);
      else next.delete(change.id);
  const isUnchanged =
    next.size === selected.size && [...next].every((id) => selected.has(id));
  return isUnchanged ? selected : next;
}

function moveShapes(state: CanvasState, changes: NodeChange[]): CanvasState {
  const base = state.history.now;
  const before = new Map(base.shapes.map((shape) => [shape.id, shape]));
  const next = new Map<string, Partial<CanvasShape>>();
  const resized = new Set<string>();
  let isMoving = false;
  let hasMoved = false;
  for (const change of changes) {
    if (change.type === "position" && change.position) {
      const { x, y } = change.position;
      next.set(change.id, {
        ...next.get(change.id),
        x: Math.round(x),
        y: Math.round(y),
      });
      hasMoved = true;
      if (change.dragging) isMoving = true;
    }
    if (change.type === "position" && change.dragging === false) hasMoved = true;
    if (change.type === "dimensions" && change.resizing !== undefined) {
      if (change.dimensions)
        next.set(change.id, {
          ...next.get(change.id),
          width: Math.round(change.dimensions.width),
          height: Math.round(change.dimensions.height),
        });
      resized.add(change.id);
      hasMoved = true;
      if (change.resizing) isMoving = true;
    }
  }
  if (!hasMoved) return state;
  for (const [id, { x, y }] of [...next]) {
    const section = before.get(id);
    if (section?.shape !== "section" || resized.has(id) || x === undefined) continue;
    for (const shape of base.shapes)
      if (!next.has(shape.id) && contains(section, shape))
        next.set(shape.id, {
          x: shape.x + x - section.x,
          y: shape.y + (y ?? section.y) - section.y,
        });
  }
  const current = valueIn(state);
  const value = {
    ...current,
    shapes: current.shapes.map((shape) =>
      next.has(shape.id) ? { ...shape, ...next.get(shape.id) } : shape,
    ),
  };
  if (isMoving) return { ...state, live: value };
  return {
    ...state,
    live: null,
    history: isSame(value, base) ? state.history : remember(state.history, value, null),
  };
}

export function reduce(state: CanvasState, action: CanvasAction): CanvasState {
  switch (action.do) {
    case "move": {
      const selected = pick(state.selected, action.changes);
      const moved = moveShapes(state, action.changes);
      return selected === moved.selected ? moved : { ...moved, selected };
    }
    case "pickArrows": {
      const selected = pick(state.selected, action.changes);
      return selected === state.selected ? state : { ...state, selected };
    }
    case "set": {
      const { now } = state.history;
      const value = typeof action.value === "function" ? action.value(now) : action.value;
      const history = isSame(value, now)
        ? state.history
        : remember(state.history, value, null);
      if (action.isQuiet && state.editing) return { ...state, history, live: null };
      return {
        history,
        live: null,
        selected: action.selected ? new Set(action.selected) : state.selected,
        editing: action.editing === undefined ? state.editing : action.editing,
      };
    }
    case "write": {
      const { id, text, height } = action;
      const { now } = state.history;
      const value = {
        ...now,
        shapes: now.shapes.map((shape) =>
          shape.id === id ? { ...shape, text, ...(height && { height }) } : shape,
        ),
        arrows: now.arrows.map((arrow) => (arrow.id === id ? { ...arrow, text } : arrow)),
      };
      return {
        ...state,
        live: null,
        history: isSame(value, now) ? state.history : remember(state.history, value, id),
      };
    }
    case "select":
      return { ...state, selected: new Set(action.ids), editing: null };
    case "edit":
      return {
        ...state,
        editing: action.id,
        selected: action.id ? new Set([action.id]) : state.selected,
        history: { ...state.history, typingIn: null },
      };
    case "undo":
    case "redo": {
      const history = (action.do === "undo" ? undo : redo)(state.history);
      const ids = new Set(
        [...history.now.shapes, ...history.now.arrows].map(({ id }) => id),
      );
      return {
        history,
        live: null,
        selected: new Set([...state.selected].filter((id) => ids.has(id))),
        editing: null,
      };
    }
  }
}

export const newId = () => crypto.randomUUID();

export function withCopies(
  value: CanvasValue,
  shapes: CanvasShape[],
  arrows: CanvasArrow[],
  distance = 28,
) {
  const ids = new Map(shapes.map(({ id }) => [id, newId()]));
  const copies = shapes.map((shape) => ({
    ...shape,
    id: ids.get(shape.id)!,
    x: shape.x + distance,
    y: shape.y + distance,
  }));
  const joined = arrows
    .filter(({ from, to }) => ids.has(from) && ids.has(to))
    .map((arrow) => ({
      ...arrow,
      id: newId(),
      from: ids.get(arrow.from)!,
      to: ids.get(arrow.to)!,
    }));
  return {
    value: {
      ...value,
      shapes: [...value.shapes, ...copies],
      arrows: [...value.arrows, ...joined],
    },
    ids: [...copies, ...joined].map(({ id }) => id),
  };
}

export const without = (value: CanvasValue, ids: ReadonlySet<string>): CanvasValue => ({
  ...value,
  shapes: value.shapes.filter(({ id }) => !ids.has(id)),
  arrows: value.arrows.filter(
    ({ id, from, to }) => !ids.has(id) && !ids.has(from) && !ids.has(to),
  ),
});

export function withArrow(value: CanvasValue, from: string, to: string) {
  const isThere = value.arrows.some((arrow) => arrow.from === from && arrow.to === to);
  if (from === to || isThere) return value;
  const arrow: CanvasArrow = { id: newId(), from, to, text: "", line: "solid" };
  return { ...value, arrows: [...value.arrows, arrow] };
}

export type Side = "top" | "right" | "bottom" | "left";

export function sidesBetween(from: CanvasShape, to: CanvasShape): [Side, Side] {
  const across = to.x + to.width / 2 - (from.x + from.width / 2);
  const down = to.y + to.height / 2 - (from.y + from.height / 2);
  const gapAcross = Math.abs(across) - (from.width + to.width) / 2;
  const gapDown = Math.abs(down) - (from.height + to.height) / 2;
  if (gapAcross >= gapDown) return across >= 0 ? ["right", "left"] : ["left", "right"];
  return down >= 0 ? ["bottom", "top"] : ["top", "bottom"];
}
