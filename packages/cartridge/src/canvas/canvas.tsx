import {
  Background,
  ConnectionMode,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  useReactFlow,
} from "@xyflow/react";
import {
  type ComponentProps,
  type ClipboardEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { cx } from "../utils/cx";
import { useIsBrowser } from "../utils/use-is-browser";
import { useIsPhone } from "../utils/use-is-phone";
import { AddBar, PickedBar, ViewBar } from "./bars";
import { CanvasContext, type CanvasLink } from "./context";
import { DrawLayer } from "./draw-layer";
import { routesOf } from "./route";
import { Arrow, type ArrowEdge, Shape, type ShapeNode } from "./shapes";
import { reduce, startState, valueIn, withArrow, withCopies, without } from "./state";
import {
  type CanvasShape,
  type CanvasShapeName,
  type CanvasValue,
  canvasToMarkdown,
  SIZES,
  drawingFrom,
  freePlace,
  isCanvasEmpty,
} from "./value";

export interface CanvasProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> {
  /** What it's for, such as "Kitchen plan". For screen readers. */
  "aria-label": string;
  /** What it starts with. Anything it can't read is left out. To open something else, change its `key`. */
  defaultValue?: CanvasValue | null;
  /** Runs after every change, but not while something is being dragged. Wait for a pause before you save. */
  onChange?: (value: CanvasValue) => void;
  /** Your own things, offered as cards. A card shows the newest `label` and `detail` of the link with its `href`. */
  links?: CanvasLink[];
  /** Runs when a card is opened, so your router can go there */
  onLinkPress?: (href: string) => void;
  /** Saves an image someone adds, and returns the address to keep. Without it people can't add pictures. If it fails, tell them why. */
  onAddImage?: (file: File) => Promise<string>;
  /** Turns an address from `onAddImage` into one the browser can open, for private images. Keep the same function. */
  onLoadImage?: (src: string) => Promise<string>;
  /** People can look around, but not change anything */
  isReadOnly?: boolean;
}

const NODE_TYPES = { shape: Shape };
const EDGE_TYPES = { arrow: Arrow };
const NO_LINKS: CanvasLink[] = [];
const ROOM = { top: "72px", bottom: "92px", x: "5%" } as const;
const FIT_FIRST = { padding: ROOM, maxZoom: 1 };
const FIT = { ...FIT_FIRST, duration: 200 };
const STEP: [number, number] = [12, 12];
const asIs = (src: string) => Promise.resolve(src);
const newId = () => crypto.randomUUID();

const describe = ({ shape, text }: CanvasShape) =>
  [text.trim() || "Empty", shape === "rounded" ? "rounded box" : shape].join(", ");

const isTouch = () => window.matchMedia?.("(pointer: coarse)").matches ?? false;

const isInField = (target: EventTarget) =>
  (target as HTMLElement).closest("input, textarea") !== null;

const imagesIn = (files?: FileList | null) =>
  [...(files ?? [])].filter(({ type }) => type.startsWith("image/"));

function CanvasBody({
  "aria-label": label,
  defaultValue,
  onChange,
  links = NO_LINKS,
  onLinkPress,
  onAddImage,
  onLoadImage = asIs,
  isReadOnly = false,
  className,
  ref,
  onKeyDown: onOwnKeyDown,
  onFocus,
  onDragOver,
  onDrop,
  onCopy,
  onPaste,
  ...props
}: CanvasProps) {
  const isPhone = useIsPhone();
  const flow = useReactFlow<ShapeNode, ArrowEdge>();
  const box = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const copied = useRef<{ value: CanvasValue; ids: ReadonlySet<string>; times: number }>(
    null,
  );
  const [state, act] = useReducer(reduce, defaultValue, startState);
  const hasBeenUsed = useRef(false);
  const [isDrawing, setDrawing] = useState(false);
  const [hasTouch] = useState(isTouch);
  const { selected, editing, history } = state;
  const value = valueIn(state);

  const latest = useRef({ onChange, now: history.now });
  useEffect(() => {
    const before = latest.current.now;
    latest.current = { onChange, now: history.now };
    if (before !== history.now) onChange?.(history.now);
  }, [history.now, onChange]);

  const [known] = useState(
    () => new WeakMap<CanvasShape, { node: ShapeNode; isSelected: boolean }>(),
  );
  const nodes = value.shapes.map((shape): ShapeNode => {
    const isSelected = selected.has(shape.id);
    const before = known.get(shape);
    if (before?.isSelected === isSelected) return before.node;
    const { width, height } = shape;
    const node: ShapeNode = {
      id: shape.id,
      type: "shape",
      position: { x: shape.x, y: shape.y },
      width,
      height,
      measured: { width, height },
      selected: isSelected,
      zIndex: shape.shape === "section" ? -1 : 1,
      ariaLabel: describe(shape),
      data: { shape },
    };
    known.set(shape, { node, isSelected });
    return node;
  });

  const byId = new Map(value.shapes.map((shape) => [shape.id, shape]));
  const routes = useMemo(() => routesOf(value), [value]);
  const edges = value.arrows.flatMap((arrow): ArrowEdge[] => {
    const found = routes.get(arrow.id);
    if (!found) return [];
    const { from, to, route } = found;
    const [sourceHandle, targetHandle] = route.sides;
    return [
      {
        id: arrow.id,
        type: "arrow",
        source: arrow.from,
        target: arrow.to,
        sourceHandle,
        targetHandle,
        selected: selected.has(arrow.id),
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "var(--ct-canvas-line)",
          width: 18,
          height: 18,
        },
        ariaLabel: `Arrow from ${describe(from)} to ${describe(to)}`,
        data: { arrow, offset: route.offset },
      },
    ];
  });

  const middle = () => {
    const area = box.current?.getBoundingClientRect();
    if (!area) return { x: 0, y: 0 };
    return flow.screenToFlowPosition({
      x: area.left + area.width / 2,
      y: area.top + area.height / 2,
    });
  };

  const show = ({ x, y, width, height }: CanvasShape) => {
    const area = box.current?.getBoundingClientRect();
    if (!area) return;
    const start = flow.flowToScreenPosition({ x, y });
    const end = flow.flowToScreenPosition({ x: x + width, y: y + height });
    const isInView =
      start.x >= area.left &&
      start.y >= area.top &&
      end.x <= area.right &&
      end.y <= area.bottom - 80;
    if (isInView) return;
    const room = Math.min(area.width / (width + 80), area.height / (height + 200));
    void flow.setCenter(x + width / 2, y + height / 2, {
      zoom: Math.min(flow.getZoom(), room),
      duration: 200,
    });
  };

  const add = (
    name: CanvasShapeName,
    more: Partial<CanvasShape> = {},
    center = middle(),
    joinedTo?: string,
  ) => {
    const size = { ...SIZES[name] };
    const shape: CanvasShape = {
      id: newId(),
      shape: name,
      ...size,
      ...freePlace(history.now.shapes, size, center),
      text: "",
      color: name === "note" ? "yellow" : "plain",
      ...more,
    };
    if (name !== "image" || !editing) show(shape);
    act({
      do: "set",
      value: (now) => {
        const next = { ...now, shapes: [...now.shapes, shape] };
        return joinedTo ? withArrow(next, joinedTo, shape.id) : next;
      },
      isQuiet: name === "image",
      selected: [shape.id],
      editing: name === "card" || name === "image" ? null : shape.id,
    });
  };

  const addImages = async (files: File[], center = middle()) => {
    if (!onAddImage) return;
    const upload = async (file: File) => onAddImage(file);
    for (const file of files) {
      const [href, ratio] = await Promise.all([
        upload(file).catch(() => null),
        createImageBitmap(file).then(
          (image) => image.height / image.width,
          () => 0.7,
        ),
      ]);
      if (href) added.current("image", { href, ...sizeFor(ratio) }, center);
    }
  };
  const added = useRef(add);
  useEffect(() => {
    added.current = add;
  });

  const isWriting = editing !== null;
  useEffect(() => {
    if (!isWriting && hasBeenUsed.current && document.activeElement === document.body)
      box.current?.focus({ preventScroll: true });
  }, [isWriting, selected]);

  const pickedShapes = value.shapes.filter(({ id }) => selected.has(id));
  const pickedArrows = value.arrows.filter(({ id }) => selected.has(id));
  const hasPicked = pickedShapes.length + pickedArrows.length > 0;
  const card =
    pickedShapes.length === 1 && pickedArrows.length === 0 ? pickedShapes[0] : undefined;
  const open = (shape?: CanvasShape) => {
    if (shape?.shape === "card" && shape.href) onLinkPress?.(shape.href);
  };

  const put = (source: CanvasValue, ids: ReadonlySet<string>, distance?: number) => {
    const result = withCopies(
      history.now,
      source.shapes.filter(({ id }) => ids.has(id)),
      source.arrows,
      distance,
    );
    if (result.ids.length > 0)
      act({ do: "set", value: result.value, selected: result.ids });
  };
  const copy = () => put(history.now, selected);
  const remove = () =>
    act({
      do: "set",
      value: without(history.now, selected),
      selected: [],
      editing: null,
    });
  const join = () => {
    const [from, to] = [...selected].filter((id) => byId.has(id));
    if (from && to) act({ do: "set", value: withArrow(history.now, from, to) });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || !event.currentTarget.contains(target)) return;
    if (target.closest("input, textarea")) return;
    const key = event.key.toLowerCase();
    if (isReadOnly) {
      const isCard = card?.shape === "card" && !target.closest("[role=toolbar]");
      if (key === "enter" && isCard) open(card);
      return;
    }
    const isCommand = event.metaKey || event.ctrlKey;
    if (target.closest("[role=toolbar]") && !isCommand && key !== "escape") return;
    const run = (action: () => void) => {
      event.preventDefault();
      event.stopPropagation();
      action();
    };
    if (isCommand && key === "z")
      run(() => act({ do: event.shiftKey ? "redo" : "undo" }));
    else if (isCommand && key === "a")
      run(() => act({ do: "select", ids: value.shapes.map(({ id }) => id) }));
    else if (isCommand && key === "d" && hasPicked) run(copy);
    else if (isCommand) return;
    else if ((key === "backspace" || key === "delete") && hasPicked) run(remove);
    else if (key === "escape" && (hasPicked || isDrawing))
      run(() => {
        setDrawing(false);
        act({ do: "select", ids: [] });
      });
    else if (key === "enter" && card && card.shape !== "drawing")
      run(() => (card.shape === "card" ? open(card) : act({ do: "edit", id: card.id })));
  };

  const copyPicked = (event: ClipboardEvent<HTMLDivElement>) => {
    if (isReadOnly || !hasPicked || isInField(event.target)) return;
    event.preventDefault();
    copied.current = { value: history.now, ids: selected, times: 0 };
    event.clipboardData.setData("text/plain", canvasToMarkdown(pickedValue()));
  };
  const pickedValue = (): CanvasValue => ({
    ...history.now,
    shapes: pickedShapes,
    arrows: history.now.arrows.filter(
      ({ from, to }) => selected.has(from) && selected.has(to),
    ),
  });
  const pasteCopied = (event: ClipboardEvent<HTMLDivElement>) => {
    if (isReadOnly || isInField(event.target)) return;
    const images = imagesIn(event.clipboardData.files);
    if (onAddImage && images.length > 0) {
      event.preventDefault();
      void addImages(images);
    } else if (copied.current) {
      event.preventDefault();
      const { value: source, ids } = copied.current;
      put(source, ids, 28 * ++copied.current.times);
    }
  };

  const write = useCallback(
    (id: string, text: string, height?: number) => act({ do: "write", id, text, height }),
    [],
  );
  const stopWriting = useCallback(() => act({ do: "edit", id: null }), []);
  const tools = useMemo(
    () => ({
      editing,
      isReadOnly,
      links: new Map(links.map((link) => [link.href, link])),
      write,
      stopWriting,
      loadImage: onLoadImage,
    }),
    [editing, isReadOnly, links, write, stopWriting, onLoadImage],
  );

  return (
    <CanvasContext value={tools}>
      <div
        role="group"
        tabIndex={-1}
        {...props}
        ref={(element) => {
          box.current = element;
          if (typeof ref === "function") return ref(element);
          if (ref) ref.current = element;
        }}
        aria-label={label}
        className={cx("ct-canvas", className)}
        data-drawing={isDrawing || undefined}
        onKeyDown={(event) => {
          onOwnKeyDown?.(event);
          onKeyDown(event);
        }}
        onFocus={(event) => {
          hasBeenUsed.current = true;
          onFocus?.(event);
        }}
        onDragOver={(event) => {
          onDragOver?.(event);
          if (onAddImage && !isReadOnly) event.preventDefault();
        }}
        onDrop={(event) => {
          onDrop?.(event);
          if (!onAddImage || isReadOnly) return;
          event.preventDefault();
          const at = flow.screenToFlowPosition({ x: event.clientX, y: event.clientY });
          void addImages(imagesIn(event.dataTransfer.files), at);
        }}
        onCopy={(event) => {
          onCopy?.(event);
          copyPicked(event);
        }}
        onPaste={(event) => {
          onPaste?.(event);
          pasteCopied(event);
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          onNodesChange={(changes) =>
            act({ do: "move", changes: changes.toArray() as never })
          }
          onEdgesChange={(changes) =>
            act({ do: "pickArrows", changes: changes.toArray() as never })
          }
          onConnect={({ source, target }) =>
            act({ do: "set", value: withArrow(history.now, source, target) })
          }
          onConnectEnd={(event, connection) => {
            const from = byId.get(connection.fromNode?.id ?? "");
            if (connection.toNode || !from || isReadOnly) return;
            const at = "changedTouches" in event ? event.changedTouches[0]! : event;
            const center = flow.screenToFlowPosition({ x: at.clientX, y: at.clientY });
            const isLike = ["note", "box", "rounded", "oval", "diamond"].includes(
              from.shape,
            );
            add(isLike ? from.shape : "box", { color: from.color }, center, from.id);
          }}
          onNodeDoubleClick={(_, { data: { shape } }) => {
            if (shape.shape === "card") open(shape);
            else if (!isReadOnly && shape.shape !== "drawing")
              act({ do: "edit", id: shape.id });
          }}
          onEdgeDoubleClick={(_, { id }) => {
            if (!isReadOnly) act({ do: "edit", id });
          }}
          connectionMode={ConnectionMode.Loose}
          connectionRadius={28}
          nodesDraggable={!isReadOnly && !editing}
          nodesConnectable={!isReadOnly}
          deleteKeyCode={null}
          multiSelectionKeyCode={["Meta", "Shift"]}
          selectionOnDrag={!hasTouch && !isReadOnly}
          selectionMode={SelectionMode.Partial}
          panOnDrag={hasTouch || isReadOnly ? true : [1, 2]}
          panOnScroll
          snapToGrid
          snapGrid={STEP}
          zoomOnDoubleClick={false}
          elevateNodesOnSelect={false}
          minZoom={0.1}
          maxZoom={3}
          fitView
          fitViewOptions={FIT_FIRST}
        >
          <Background gap={24} size={1.5} color="var(--ct-canvas-dots)" />
        </ReactFlow>
        {isDrawing && (
          <DrawLayer
            onDraw={(points) => {
              const shape: CanvasShape = {
                id: newId(),
                shape: "drawing",
                text: "",
                color: "plain",
                ...drawingFrom(points),
              };
              act({
                do: "set",
                value: { ...history.now, shapes: [...history.now.shapes, shape] },
                selected: [],
              });
            }}
          />
        )}
        {isCanvasEmpty(value) && !isDrawing && !isReadOnly && (
          <p className="ct-canvas__hint">
            Add a note or a shape below, then pull an arrow from its edge.
          </p>
        )}
        <ViewBar
          isReadOnly={isReadOnly}
          canUndo={history.past.length > 0}
          canRedo={history.next.length > 0}
          onUndo={() => act({ do: "undo" })}
          onRedo={() => act({ do: "redo" })}
          onFit={() => void flow.fitView(FIT)}
        />
        {!isReadOnly && !(isPhone && hasPicked && !isDrawing) && (
          <AddBar
            links={links}
            isDrawing={isDrawing}
            onDrawingChange={(next) => {
              setDrawing(next);
              act({ do: "select", ids: [] });
            }}
            onAdd={(name, more) => {
              setDrawing(false);
              add(name, more);
            }}
            onPickImages={onAddImage && (() => picker.current?.click())}
          />
        )}
        {!isReadOnly && hasPicked && !editing && !isDrawing && (
          <PickedBar
            shapes={pickedShapes}
            arrows={pickedArrows}
            isPhone={isPhone}
            onShapesChange={(next) =>
              act({
                do: "set",
                value: {
                  ...history.now,
                  shapes: history.now.shapes.map((shape) =>
                    selected.has(shape.id) ? { ...shape, ...next } : shape,
                  ),
                },
              })
            }
            onArrowsChange={(change) =>
              act({
                do: "set",
                value: {
                  ...history.now,
                  arrows: history.now.arrows.map((arrow) =>
                    selected.has(arrow.id) ? { ...arrow, ...change(arrow) } : arrow,
                  ),
                },
              })
            }
            onWrite={() => act({ do: "edit", id: [...selected][0] ?? null })}
            onJoin={join}
            onOpen={card?.shape === "card" && onLinkPress ? () => open(card) : undefined}
            onCopy={copy}
            onRemove={remove}
          />
        )}
        {onAddImage && (
          <input
            ref={picker}
            type="file"
            accept="image/*"
            multiple
            hidden
            aria-label="Choose pictures"
            onChange={(event) => {
              const images = imagesIn(event.target.files);
              event.target.value = "";
              void addImages(images);
            }}
          />
        )}
      </div>
    </CanvasContext>
  );
}

const sizeFor = (ratio: number) => {
  const width = ratio > 1.4 ? 220 : SIZES.image.width;
  return { width, height: Math.max(40, Math.round(width * ratio)) };
};

/** What a server sends, until the browser can measure. */
function ClosedCanvas({
  defaultValue: _value,
  onChange: _onChange,
  links: _links,
  onLinkPress: _onLinkPress,
  onAddImage: _onAddImage,
  onLoadImage: _onLoadImage,
  isReadOnly: _isReadOnly,
  className,
  ...props
}: CanvasProps) {
  return (
    <div role="group" tabIndex={-1} {...props} className={cx("ct-canvas", className)} />
  );
}

/**
 * An endless board for notes, shapes, drawings, pictures and cards, joined by arrows that follow
 * when you move things. Scroll to look around and pinch to zoom. It fills the height that's left,
 * so give it a page of its own. For cards that move between columns use `Board`.
 *
 * @example
 * <Canvas
 *   aria-label="Kitchen plan"
 *   defaultValue={{
 *     type: "canvas",
 *     shapes: [
 *       { id: "a", shape: "note", x: 0, y: 0, width: 180, height: 140, text: "Measure the wall", color: "yellow" },
 *       { id: "b", shape: "box", x: 280, y: 30, width: 180, height: 80, text: "Order cabinets", color: "blue" },
 *     ],
 *     arrows: [{ id: "c", from: "a", to: "b", text: "then", line: "solid" }],
 *   }}
 *   onChange={(value) => console.log(value)}
 * />
 */
export function Canvas(props: CanvasProps) {
  if (!useIsBrowser()) return <ClosedCanvas {...props} />;
  return (
    <ReactFlowProvider>
      <CanvasBody {...props} />
    </ReactFlowProvider>
  );
}
