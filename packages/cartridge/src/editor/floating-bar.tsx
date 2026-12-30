import type { Editor as TiptapEditor } from "@tiptap/core";
import { NodeSelection } from "@tiptap/pm/state";
import { useEffect, useRef, useState, type ReactNode } from "react";

interface FloatingBarProps {
  editor: TiptapEditor;
  children: ReactNode;
}

const GAP = 8;

/** Shows its buttons over the words that are picked. */
export function FloatingBar({ editor, children }: FloatingBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ x: number; y: number }>();

  useEffect(() => {
    if (editor.isDestroyed) return;
    const text = editor.view.dom;
    let isPicking = false;
    let frame = 0;
    const isUsed = () =>
      editor.isFocused ||
      bar.current?.contains(document.activeElement) ||
      Boolean(bar.current?.querySelector('[aria-expanded="true"]'));
    const show = () => {
      const { selection } = editor.state;
      const box = text.closest(".ct-editor")?.getBoundingClientRect();
      const isBlock =
        selection instanceof NodeSelection && selection.node.type.name !== "image";
      if (!box || !bar.current || selection.empty || isBlock || isPicking || !isUsed())
        return setPlace(undefined);
      const from = editor.view.coordsAtPos(selection.from);
      const room = box.width - bar.current.offsetWidth;
      const above = from.top - box.top - bar.current.offsetHeight - GAP;
      const below = editor.view.coordsAtPos(selection.to).bottom - box.top + GAP;
      setPlace({
        x: Math.max(0, Math.min(from.left - box.left, room)),
        y: from.top - bar.current.offsetHeight - GAP < 56 ? below : above,
      });
    };
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(show);
    };
    const start = (event: PointerEvent) => {
      if (!bar.current?.contains(event.target as Element)) isPicking = true;
    };
    const stop = () => {
      isPicking = false;
      later();
    };
    text.addEventListener("pointerdown", start);
    document.addEventListener("pointerup", stop);
    editor.on("selectionUpdate", later).on("focus", later).on("blur", later);
    editor.on("update", later);
    return () => {
      cancelAnimationFrame(frame);
      text.removeEventListener("pointerdown", start);
      document.removeEventListener("pointerup", stop);
      editor.off("selectionUpdate", later).off("focus", later).off("blur", later);
      editor.off("update", later);
    };
  }, [editor]);

  return (
    <div
      ref={bar}
      className="ct-editor__floating"
      data-shown={place ? "" : undefined}
      style={place && { insetInlineStart: place.x, insetBlockStart: place.y }}
    >
      {children}
    </div>
  );
}
