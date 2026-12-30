import { useReactFlow } from "@xyflow/react";
import { type PointerEvent, useRef, useState } from "react";
import { pathThrough } from "./value";

interface DrawLayerProps {
  onDraw: (points: [number, number][]) => void;
}

export function DrawLayer({ onDraw }: DrawLayerProps) {
  const { screenToFlowPosition } = useReactFlow();
  const line = useRef<[number, number][]>([]);
  const pointer = useRef<number>(null);
  const [shown, setShown] = useState<[number, number][]>([]);

  const add = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const { x, y } = screenToFlowPosition(
      { x: event.clientX, y: event.clientY },
      { snapToGrid: false },
    );
    line.current.push([x, y]);
    const next: [number, number] = [event.clientX - box.left, event.clientY - box.top];
    setShown((points) => [...points, next]);
  };
  const stop = () => {
    pointer.current = null;
    line.current = [];
    setShown([]);
  };

  return (
    <svg
      className="ct-canvas__drawing"
      aria-hidden="true"
      onPointerDown={(event) => {
        if (pointer.current !== null || event.button !== 0) return;
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        add(event);
      }}
      onPointerMove={(event) => {
        if (event.pointerId === pointer.current) add(event);
      }}
      onPointerUp={(event) => {
        if (event.pointerId !== pointer.current) return;
        const points = line.current;
        stop();
        if (points.length > 1) onDraw(points);
      }}
      onPointerCancel={stop}
    >
      <path d={pathThrough(shown)} />
    </svg>
  );
}
