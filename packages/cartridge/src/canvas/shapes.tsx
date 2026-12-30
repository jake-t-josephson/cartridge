import {
  EdgeLabelRenderer,
  type Edge,
  type EdgeProps,
  Handle,
  type Node,
  type NodeProps,
  NodeResizer,
  Position,
  getSmoothStepPath,
  BaseEdge,
} from "@xyflow/react";
import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { CanvasContext } from "./context";
import { type CanvasArrow, type CanvasShape, pathThrough } from "./value";

export type ShapeNode = Node<{ shape: CanvasShape }, "shape">;
export type ArrowEdge = Edge<{ arrow: CanvasArrow; offset: number }, "arrow">;

const SIDES = [
  ["top", Position.Top],
  ["right", Position.Right],
  ["bottom", Position.Bottom],
  ["left", Position.Left],
] as const;

const LEAST: Partial<Record<CanvasShape["shape"], [number, number]>> = {
  section: [160, 120],
  card: [160, 56],
  drawing: [16, 16],
};

const SAYS: Partial<Record<CanvasShape["shape"], string>> = {
  note: "Write a note",
  section: "Name this section",
};

function Words({ shape }: { shape: CanvasShape }) {
  const { write, stopWriting } = useContext(CanvasContext);
  const field = useRef<HTMLTextAreaElement>(null);
  const { id, text, height } = shape;
  const isTitle = shape.shape === "section" || shape.shape === "image";

  const grow = () => {
    const area = field.current;
    if (!area) return 0;
    area.style.blockSize = "0";
    const needed = area.scrollHeight;
    area.style.blockSize = `${needed}px`;
    return needed;
  };

  useLayoutEffect(() => {
    grow();
  }, [text]);

  useEffect(() => {
    const area = field.current;
    area?.focus({ preventScroll: true });
    area?.select();
  }, []);

  return (
    <textarea
      ref={field}
      className="ct-canvas__field nodrag nopan nowheel"
      aria-label="Words"
      placeholder={SAYS[shape.shape] ?? "Write something"}
      value={text}
      rows={1}
      maxLength={5000}
      onChange={(event) => {
        const next = event.target.value;
        event.target.style.blockSize = "0";
        const needed = event.target.scrollHeight;
        event.target.style.blockSize = `${needed}px`;
        const room = shape.shape === "diamond" || shape.shape === "oval" ? 1.6 : 1;
        const tall = Math.ceil(needed * room) + (shape.shape === "text" ? 8 : 28);
        write(
          id,
          next,
          isTitle ? undefined : shape.shape === "text" ? tall : Math.max(height, tall),
        );
      }}
      onBlur={stopWriting}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape" || (event.key === "Enter" && isTitle)) {
          event.preventDefault();
          stopWriting();
        }
      }}
    />
  );
}

function Picture({ shape }: { shape: CanvasShape }) {
  const { loadImage } = useContext(CanvasContext);
  const [loaded, setLoaded] = useState<{ href: string; src: string | null }>();
  const href = shape.href ?? "";
  useEffect(() => {
    let isCurrent = true;
    loadImage(href).then(
      (src) => isCurrent && setLoaded({ href, src }),
      () => isCurrent && setLoaded({ href, src: null }),
    );
    return () => {
      isCurrent = false;
    };
  }, [href, loadImage]);
  const src = loaded?.href === href ? loaded.src : undefined;
  if (src === null)
    return <span className="ct-canvas__problem">This image can't be shown</span>;
  if (!src) return null;
  return (
    <img
      src={src}
      alt={shape.text}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setLoaded({ href, src: null })}
    />
  );
}

function Card({ shape }: { shape: CanvasShape }) {
  const { links } = useContext(CanvasContext);
  const link = links.get(shape.href ?? "");
  const Icon = link?.Icon ?? FileText;
  return (
    <>
      <Icon size={18} aria-hidden="true" />
      <span className="ct-canvas__card-words">
        <span className="ct-canvas__card-label">
          {link?.label ?? (shape.text || "Not here any more")}
        </span>
        {link?.detail && <span className="ct-canvas__card-detail">{link.detail}</span>}
      </span>
    </>
  );
}

function Drawing({ shape }: { shape: CanvasShape }) {
  const { points = [], width, height } = shape;
  const wide = Math.max(1, ...points.map(([x]) => x));
  const tall = Math.max(1, ...points.map(([, y]) => y));
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${wide} ${tall}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={pathThrough(points)} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Shape({ data, selected }: NodeProps<ShapeNode>) {
  const { shape } = data;
  const { editing, isReadOnly } = useContext(CanvasContext);
  const isEditing = editing === shape.id;
  const [least, short] = LEAST[shape.shape] ?? [48, 32];
  return (
    <>
      <NodeResizer
        isVisible={selected && !isReadOnly && !isEditing}
        minWidth={least}
        minHeight={short}
        keepAspectRatio={shape.shape === "image"}
        lineClassName="ct-canvas__edge"
        handleClassName="ct-canvas__corner"
      />
      <div
        className="ct-canvas__shape"
        data-shape={shape.shape}
        data-color={shape.color}
        data-selected={selected || undefined}
      >
        {shape.shape === "image" && <Picture shape={shape} />}
        {shape.shape === "drawing" && <Drawing shape={shape} />}
        {shape.shape === "card" && <Card shape={shape} />}
        {shape.shape !== "card" &&
          shape.shape !== "drawing" &&
          (isEditing ? (
            <Words shape={shape} />
          ) : (
            shape.shape !== "image" && (
              <span className="ct-canvas__words">{shape.text}</span>
            )
          ))}
      </div>
      {SIDES.map(([side, position]) => (
        <Handle
          key={side}
          id={side}
          type="source"
          position={position}
          isConnectable={!isReadOnly}
          className="ct-canvas__dot"
        />
      ))}
    </>
  );
}

export function Arrow({
  id,
  data,
  selected,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
}: EdgeProps<ArrowEdge>) {
  const { editing, write, stopWriting } = useContext(CanvasContext);
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 14,
    offset: data?.offset,
  });
  const isEditing = editing === id;
  const text = data?.arrow.text ?? "";
  return (
    <>
      <BaseEdge
        path={path}
        markerEnd={markerEnd}
        interactionWidth={24}
        className="ct-canvas__line"
        data-line={data?.arrow.line}
        data-selected={selected || undefined}
      />
      {(isEditing || text) && (
        <EdgeLabelRenderer>
          <div
            className="ct-canvas__label nodrag nopan"
            data-editing={isEditing || undefined}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            {isEditing ? (
              <input
                autoFocus
                aria-label="Words on the arrow"
                value={text}
                size={Math.max(8, text.length + 1)}
                maxLength={200}
                onChange={(event) => write(id, event.target.value)}
                onBlur={stopWriting}
                onKeyDown={(event) => {
                  event.stopPropagation();
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === "Enter" || event.key === "Escape") stopWriting();
                }}
              />
            ) : (
              text
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
