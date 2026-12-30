import { getNodesBounds } from "@xyflow/react";
import { toBlob } from "html-to-image";
import type { CanvasValue } from "./value";

const EDGE = 32;
const MOST = 8000;

const LINES = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap"];

function keepLines(board: HTMLElement) {
  const lines = [...board.querySelectorAll<SVGElement>("path, polyline")];
  const before = lines.map((line) => line.getAttribute("style"));
  const looks = lines.map((line) => {
    const look = getComputedStyle(line);
    return LINES.map((name) => [name, look.getPropertyValue(name)] as const);
  });
  lines.forEach((line, index) => {
    for (const [name, value] of looks[index]!) line.style.setProperty(name, value);
  });
  return () =>
    lines.forEach((line, index) => {
      const style = before[index];
      if (style == null) line.removeAttribute("style");
      else line.setAttribute("style", style);
    });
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
  const putBack = keepLines(board);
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
  }).finally(putBack);
}
