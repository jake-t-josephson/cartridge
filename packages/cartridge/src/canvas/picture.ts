import { getNodesBounds } from "@xyflow/react";
import { toBlob } from "html-to-image";
import type { CanvasValue } from "./value";

const EDGE = 32;
const MOST = 8000;

const LINES = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap"];

function keepLines(board: HTMLElement) {
  for (const path of board.querySelectorAll("path, polyline")) {
    const look = getComputedStyle(path);
    for (const name of LINES) path.setAttribute(name, look.getPropertyValue(name));
  }
}

/**
 * Turns what's on an open `Canvas` into a PNG, however far it stretches. Give it the canvas's
 * element, from its `ref`, and its newest value. Gives `null` when nothing is on it.
 */
export async function canvasToPicture(
  element: HTMLElement,
  { shapes }: CanvasValue,
): Promise<Blob | null> {
  const board = element.querySelector<HTMLElement>(".react-flow__viewport");
  if (!board || shapes.length === 0) return null;
  keepLines(board);
  const { x, y, width, height } = getNodesBounds(
    shapes.map((shape) => ({
      ...shape,
      position: { x: shape.x, y: shape.y },
      data: {},
    })),
  );
  const scale = Math.min(1, MOST / (width + EDGE * 2), MOST / (height + EDGE * 2));
  const size = {
    width: Math.ceil((width + EDGE * 2) * scale),
    height: Math.ceil((height + EDGE * 2) * scale),
  };
  const isPart = (node: HTMLElement) =>
    !node.classList?.contains("react-flow__handle") &&
    !node.classList?.contains("react-flow__resize-control");
  return toBlob(board, {
    ...size,
    pixelRatio: Math.min(2, MOST / Math.max(size.width, size.height)),
    backgroundColor: getComputedStyle(element).backgroundColor,
    filter: isPart,
    style: {
      width: `${size.width}px`,
      height: `${size.height}px`,
      transform: `translate(${(EDGE - x) * scale}px, ${(EDGE - y) * scale}px) scale(${scale})`,
    },
  });
}
