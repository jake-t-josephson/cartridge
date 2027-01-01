import {
  Circle,
  CopyPlus,
  Diamond,
  Ellipsis,
  FilePlus2,
  Frame,
  ImagePlus,
  Maximize,
  MoveRight,
  Pencil,
  Redo2,
  Shapes,
  Square,
  SquareRoundCorner,
  StickyNote,
  Trash2,
  Type,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { Toolbar } from "react-aria-components";
import { Button, ToggleButton } from "../components/button";
import { Menu, MenuItem, MenuTrigger } from "../components/menu";
import type { CanvasLink } from "./context";
import {
  CANVAS_COLORS,
  type CanvasArrow,
  type CanvasColor,
  type CanvasShape,
  type CanvasShapeName,
} from "./value";

const OUTLINES: { id: CanvasShapeName; label: string; Icon: LucideIcon }[] = [
  { id: "box", label: "Box", Icon: Square },
  { id: "rounded", label: "Rounded box", Icon: SquareRoundCorner },
  { id: "oval", label: "Oval", Icon: Circle },
  { id: "diamond", label: "Diamond", Icon: Diamond },
];
const TURNS = [...OUTLINES, { id: "note", label: "Note", Icon: StickyNote } as const];
const canTurn = ({ shape }: CanvasShape) => TURNS.some(({ id }) => id === shape);

const COLOR_NAMES: Record<CanvasColor, string> = {
  plain: "Plain",
  yellow: "Yellow",
  orange: "Orange",
  red: "Red",
  magenta: "Pink",
  violet: "Purple",
  blue: "Blue",
  cyan: "Light blue",
  green: "Green",
};

interface AddBarProps {
  links: CanvasLink[];
  isDrawing: boolean;
  onDrawingChange: (isDrawing: boolean) => void;
  onAdd: (shape: CanvasShapeName, more?: Partial<CanvasShape>) => void;
  onPickImages?: () => void;
}

export function AddBar({
  links,
  isDrawing,
  onDrawingChange,
  onAdd,
  onPickImages,
}: AddBarProps) {
  return (
    <Toolbar
      aria-label="Add to the canvas"
      className="ct-canvas__bar"
      data-place="bottom"
    >
      <Button
        isIconOnly
        showTooltip
        variant="ghost"
        aria-label="Note"
        onPress={() => onAdd("note")}
      >
        <StickyNote size={18} aria-hidden="true" />
      </Button>
      <MenuTrigger>
        <Button variant="ghost" isIconOnly aria-label="Shape">
          <Shapes size={18} aria-hidden="true" />
        </Button>
        <Menu placement="top" onAction={(id) => onAdd(id as CanvasShapeName)}>
          {OUTLINES.map(({ id, label, Icon }) => (
            <MenuItem key={id} id={id} textValue={label}>
              <span className="ct-canvas__choice">
                <Icon size={16} aria-hidden="true" /> {label}
              </span>
            </MenuItem>
          ))}
        </Menu>
      </MenuTrigger>
      <Button
        isIconOnly
        showTooltip
        variant="ghost"
        aria-label="Text"
        onPress={() => onAdd("text")}
      >
        <Type size={18} aria-hidden="true" />
      </Button>
      <Button
        isIconOnly
        showTooltip
        variant="ghost"
        aria-label="Section"
        onPress={() => onAdd("section")}
      >
        <Frame size={18} aria-hidden="true" />
      </Button>
      <ToggleButton
        variant="ghost"
        isIconOnly
        aria-label="Draw"
        isSelected={isDrawing}
        onChange={onDrawingChange}
      >
        <Pencil size={18} aria-hidden="true" />
      </ToggleButton>
      {links.length > 0 && (
        <MenuTrigger>
          <Button variant="ghost" isIconOnly aria-label="Card">
            <FilePlus2 size={18} aria-hidden="true" />
          </Button>
          <Menu
            aria-label="Add a card"
            searchLabel="Find something to add"
            placement="top"
            items={links.map((link) => ({ ...link, id: link.href }))}
            onAction={(href) => {
              const link = links.find((one) => one.href === href);
              if (link) onAdd("card", { href: link.href, text: link.label });
            }}
          >
            {({ id, label, detail, Icon }) => (
              <MenuItem id={id} textValue={`${label} ${detail ?? ""}`}>
                <span className="ct-canvas__choice">
                  {Icon && <Icon size={16} />} {label}
                  {detail && <span className="ct-canvas__choice-detail">{detail}</span>}
                </span>
              </MenuItem>
            )}
          </Menu>
        </MenuTrigger>
      )}
      {onPickImages && (
        <Button
          isIconOnly
          showTooltip
          variant="ghost"
          aria-label="Picture"
          onPress={onPickImages}
        >
          <ImagePlus size={18} aria-hidden="true" />
        </Button>
      )}
    </Toolbar>
  );
}

interface ViewBarProps {
  isReadOnly: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onFit: () => void;
}

export function ViewBar({
  isReadOnly,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onFit,
}: ViewBarProps) {
  return (
    <Toolbar aria-label="Canvas" className="ct-canvas__bar" data-place="corner">
      {!isReadOnly && (
        <>
          <Button
            isIconOnly
            showTooltip
            variant="ghost"
            aria-label="Undo"
            onPress={onUndo}
            isDisabled={!canUndo}
          >
            <Undo2 size={18} aria-hidden="true" />
          </Button>
          <Button
            isIconOnly
            showTooltip
            variant="ghost"
            aria-label="Redo"
            onPress={onRedo}
            isDisabled={!canRedo}
          >
            <Redo2 size={18} aria-hidden="true" />
          </Button>
        </>
      )}
      <Button
        isIconOnly
        showTooltip
        variant="ghost"
        aria-label="Show everything"
        onPress={onFit}
      >
        <Maximize size={18} aria-hidden="true" />
      </Button>
    </Toolbar>
  );
}

interface PickedBarProps {
  shapes: CanvasShape[];
  arrows: CanvasArrow[];
  isPhone: boolean;
  onShapesChange: (next: Partial<CanvasShape>) => void;
  onArrowsChange: (next: (arrow: CanvasArrow) => Partial<CanvasArrow>) => void;
  onWrite: () => void;
  onJoin: () => void;
  onOpen?: () => void;
  onCopy: () => void;
  onRemove: () => void;
}

export function PickedBar({
  shapes,
  arrows,
  isPhone,
  onShapesChange,
  onArrowsChange,
  onWrite,
  onJoin,
  onOpen,
  onCopy,
  onRemove,
}: PickedBarProps) {
  const [only] = shapes.length + arrows.length === 1 ? [...shapes, ...arrows] : [];
  const canWrite = only && !("shape" in only && ["card", "drawing"].includes(only.shape));
  const canColor =
    shapes.length > 0 && shapes.every(({ shape }) => !["image", "card"].includes(shape));
  const [color] = new Set(shapes.map((shape) => shape.color));
  const [outline] = new Set(shapes.map(({ shape }) => shape));
  const isDashed = arrows.length > 0 && arrows.every(({ line }) => line === "dashed");
  const onlyArrows = arrows.length > 0 && shapes.length === 0;
  return (
    <Toolbar
      aria-label="What you picked"
      className="ct-canvas__bar"
      data-place={isPhone ? "bottom" : "top"}
    >
      {onOpen && (
        <Button variant="ghost" onPress={onOpen}>
          Open
        </Button>
      )}
      {canWrite && (
        <Button
          isIconOnly
          showTooltip
          variant="ghost"
          aria-label="Change the words"
          onPress={onWrite}
        >
          <Type size={18} aria-hidden="true" />
        </Button>
      )}
      {canColor && (
        <MenuTrigger>
          <Button variant="ghost" isIconOnly aria-label="Color">
            <span className="ct-canvas__swatch" data-color={color} />
          </Button>
          <Menu
            placement={isPhone ? "top" : "bottom"}
            selectionMode="single"
            selectedKeys={color ? [color] : []}
            onAction={(id) => onShapesChange({ color: id as CanvasColor })}
          >
            {CANVAS_COLORS.map((id) => (
              <MenuItem key={id} id={id} textValue={COLOR_NAMES[id]}>
                <span className="ct-canvas__choice">
                  <span className="ct-canvas__swatch" data-color={id} /> {COLOR_NAMES[id]}
                </span>
              </MenuItem>
            ))}
          </Menu>
        </MenuTrigger>
      )}
      {shapes.length > 0 && shapes.every(canTurn) && (
        <MenuTrigger>
          <Button variant="ghost" isIconOnly aria-label="Turn into">
            <Shapes size={18} aria-hidden="true" />
          </Button>
          <Menu
            placement={isPhone ? "top" : "bottom"}
            selectionMode="single"
            selectedKeys={outline ? [outline] : []}
            onAction={(id) => onShapesChange({ shape: id as CanvasShapeName })}
          >
            {TURNS.map(({ id, label, Icon }) => (
              <MenuItem key={id} id={id} textValue={label}>
                <span className="ct-canvas__choice">
                  <Icon size={16} aria-hidden="true" /> {label}
                </span>
              </MenuItem>
            ))}
          </Menu>
        </MenuTrigger>
      )}
      {shapes.length === 2 && (
        <Button
          isIconOnly
          showTooltip
          variant="ghost"
          aria-label="Join with an arrow"
          onPress={onJoin}
        >
          <MoveRight size={18} aria-hidden="true" />
        </Button>
      )}
      {onlyArrows && (
        <MenuTrigger>
          <Button variant="ghost" isIconOnly aria-label="Arrow">
            <Ellipsis size={18} aria-hidden="true" />
          </Button>
          <Menu
            placement={isPhone ? "top" : "bottom"}
            onAction={(id) =>
              onArrowsChange((arrow) =>
                id === "turn"
                  ? { from: arrow.to, to: arrow.from }
                  : { line: isDashed ? "solid" : "dashed" },
              )
            }
          >
            <MenuItem id="turn">Turn around</MenuItem>
            <MenuItem id="line">{isDashed ? "Solid line" : "Dashed line"}</MenuItem>
          </Menu>
        </MenuTrigger>
      )}
      {shapes.length > 0 && (
        <Button
          isIconOnly
          showTooltip
          variant="ghost"
          aria-label="Duplicate"
          onPress={onCopy}
        >
          <CopyPlus size={18} aria-hidden="true" />
        </Button>
      )}
      <Button
        isIconOnly
        showTooltip
        variant="ghost"
        aria-label="Remove"
        onPress={onRemove}
      >
        <Trash2 size={18} aria-hidden="true" />
      </Button>
    </Toolbar>
  );
}
