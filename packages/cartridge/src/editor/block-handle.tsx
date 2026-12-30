import type { Editor as TiptapEditor } from "@tiptap/core";
import { NodeSelection } from "@tiptap/pm/state";
import { GripVertical, Plus } from "lucide-react";
import { Menu, Popover } from "react-aria-components";
import { useEffect, useRef, useState } from "react";
import { MenuItem, MenuSection } from "../components/menu";
import { useScopeAttrs } from "../provider/ui-provider";
import {
  TURN_INTO,
  canTurn,
  deleteBlock,
  duplicateBlock,
  moveBlock,
  selectBlock,
  turnInto,
} from "./block-actions";

/** What can be done with one block. Goes inside a `Menu`. */
export function BlockActions({ editor, pos }: { editor: TiptapEditor; pos: number }) {
  return (
    <>
      <MenuItem id="up" shortcut="⌥⇧↑" onAction={() => moveBlock(editor, pos, -1)}>
        Move up
      </MenuItem>
      <MenuItem id="down" shortcut="⌥⇧↓" onAction={() => moveBlock(editor, pos, 1)}>
        Move down
      </MenuItem>
      <MenuItem id="duplicate" shortcut="⌘D" onAction={() => duplicateBlock(editor, pos)}>
        Duplicate
      </MenuItem>
      <MenuItem id="delete" tone="danger" onAction={() => deleteBlock(editor, pos)}>
        Delete
      </MenuItem>
      {canTurn(editor, pos) && (
        <MenuSection title="Turn into">
          {TURN_INTO.map(({ id, label, Icon }) => (
            <MenuItem
              key={id}
              id={`into-${id}`}
              textValue={label}
              onAction={() => turnInto(editor, pos, id)}
            >
              <span className="ct-editor__block">
                <Icon size={16} aria-hidden="true" />
                {label}
              </span>
            </MenuItem>
          ))}
        </MenuSection>
      )}
    </>
  );
}

interface Place {
  pos: number;
  top: number;
}

function placeOf(editor: TiptapEditor, root: HTMLElement, y: number): Place | undefined {
  const { view } = editor;
  const block = [...view.dom.children].find((child) => {
    const { top, bottom } = child.getBoundingClientRect();
    return y >= top - 4 && y <= bottom + 4;
  });
  if (!(block instanceof HTMLElement)) return;
  const inside = view.posAtDOM(block, 0);
  const at = editor.state.doc.resolve(inside);
  const pos = at.depth === 0 ? inside : at.before(1);
  if (!editor.state.doc.nodeAt(pos)) return;
  const line = parseFloat(getComputedStyle(block).lineHeight) || 24;
  const top = block.getBoundingClientRect().top - root.getBoundingClientRect().top;
  return { pos, top: top + Math.min(line, block.offsetHeight) / 2 };
}

/** The two buttons beside the block the mouse is on: add one under it, and move or change it. */
export function BlockHandle({ editor }: { editor: TiptapEditor }) {
  const scopeAttrs = useScopeAttrs();
  const [place, setPlace] = useState<Place>();
  const [isOpen, setIsOpen] = useState(false);
  const grip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (editor.isDestroyed) return;
    const element = editor.view.dom.closest<HTMLElement>(".ct-editor");
    if (!element || isOpen) return;
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.buttons > 0) return;
      setPlace((before) => placeOf(editor, element, event.clientY) ?? before);
    };
    const leave = () => setPlace(undefined);
    const hide = () => setPlace(undefined);
    element.addEventListener("pointermove", follow);
    element.addEventListener("pointerleave", leave);
    editor.on("update", hide);
    return () => {
      element.removeEventListener("pointermove", follow);
      element.removeEventListener("pointerleave", leave);
      editor.off("update", hide);
    };
  }, [editor, isOpen]);

  if (!place) return null;
  const { pos, top } = place;

  function addUnder() {
    const node = editor.state.doc.nodeAt(pos);
    if (!node) return;
    const isEmpty = node.type.name === "paragraph" && node.content.size === 0;
    const at = isEmpty ? pos : pos + node.nodeSize;
    const chain = editor.chain().focus();
    if (!isEmpty) chain.insertContentAt(at, { type: "paragraph" });
    chain
      .setTextSelection(at + 1)
      .insertContent("/")
      .run();
  }

  return (
    <div className="ct-editor__handle" style={{ insetBlockStart: top }}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Add a block under this one"
        title="Add a block"
        onClick={addUnder}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
      <button
        ref={grip}
        type="button"
        tabIndex={-1}
        draggable
        aria-label="Move or change this block"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title="Drag to move, press for more"
        onClick={() => {
          selectBlock(editor, pos);
          setIsOpen(true);
        }}
        onDragStart={({ dataTransfer }) => {
          selectBlock(editor, pos);
          const { view, state } = editor;
          const slice = state.selection.content();
          const { dom, text } = view.serializeForClipboard(slice);
          dataTransfer.clearData();
          dataTransfer.setData("text/html", dom.innerHTML);
          dataTransfer.setData("text/plain", text);
          dataTransfer.effectAllowed = "copyMove";
          const block = view.nodeDOM(pos);
          if (block instanceof HTMLElement) dataTransfer.setDragImage(block, 0, 0);
          view.dragging = Object.assign(
            { slice, move: true },
            { node: NodeSelection.create(state.doc, pos) },
          );
        }}
        onDragEnd={() => setPlace(undefined)}
      >
        <GripVertical size={16} aria-hidden="true" />
      </button>
      <Popover
        {...scopeAttrs}
        triggerRef={grip}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom start"
        className="ct-menu"
      >
        <Menu
          aria-label="Move or change this block"
          className="ct-menu__list"
          onAction={() => setIsOpen(false)}
          onClose={() => setIsOpen(false)}
        >
          <BlockActions editor={editor} pos={pos} />
        </Menu>
      </Popover>
    </div>
  );
}
