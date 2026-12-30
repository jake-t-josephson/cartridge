import { Extension } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion, { type SuggestionProps } from "@tiptap/suggestion";
import { createPortal } from "react-dom";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useScopeAttrs } from "../provider/ui-provider";
import type { Block } from "./blocks";

export interface BlockMenuState {
  props: SuggestionProps<Block, Block>;
  index: number;
}

export interface BlockMenuHandlers {
  /** The key that opens it */
  char: "/" | "@";
  find: (query: string) => Block[];
  show: (state: BlockMenuState | null) => void;
}

export const optionId = (menuId: string, index: number) => `${menuId}-${index}`;

export function blockMenu({ char, find, show }: BlockMenuHandlers) {
  const name = char === "/" ? "blockMenu" : "linkMenu";
  return Extension.create({
    name,
    addProseMirrorPlugins() {
      return [
        Suggestion<Block, Block>({
          editor: this.editor,
          pluginKey: new PluginKey(name),
          char,
          allowSpaces: true,
          allow: ({ state, range }) =>
            !state.doc.resolve(range.from).parent.type.spec.code,
          items: ({ query }) => (/^\s|\s\s/.test(query) ? [] : find(query)),
          command: ({ editor, range, props }) => props.insert(editor, range),
          render: () => {
            let current: BlockMenuState | null = null;
            const set = (next: BlockMenuState | null) => {
              current = next;
              show(next);
            };
            return {
              onStart: (props) => set({ props, index: 0 }),
              onUpdate: (props) => set({ props, index: 0 }),
              onExit: () => set(null),
              onKeyDown: ({ event }) => {
                const count = current?.props.items.length ?? 0;
                if (!current || count === 0) return false;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  const step = event.key === "ArrowDown" ? 1 : -1;
                  set({ ...current, index: (current.index + step + count) % count });
                  return true;
                }
                if (event.key === "Enter" || event.key === "Tab") {
                  current.props.command(current.props.items[current.index]!);
                  return true;
                }
                return false;
              },
            };
          },
        }),
      ];
    },
  });
}

export function BlockMenu({ id, props, index }: BlockMenuState & { id: string }) {
  const scopeAttrs = useScopeAttrs();
  const list = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<CSSProperties>({ visibility: "hidden" });

  useLayoutEffect(() => {
    const at = props.clientRect?.();
    const box = list.current?.getBoundingClientRect();
    if (!at || !box) return;
    const view = window.visualViewport;
    const bottom = view ? view.offsetTop + view.height : window.innerHeight;
    const goesUp = at.bottom + box.height > bottom && at.top > box.height;
    setPlace({
      "--ct-x": `${Math.max(0, Math.min(at.left, window.innerWidth - box.width))}px`,
      "--ct-y": `${goesUp ? at.top - box.height : at.bottom}px`,
    } as CSSProperties);
  }, [props]);

  useLayoutEffect(() => {
    list.current?.querySelector("[data-focused]")?.scrollIntoView({ block: "nearest" });
  }, [index]);

  if (props.items.length === 0) return null;
  return createPortal(
    <div {...scopeAttrs} className="ct-editor-menu" style={place} ref={list}>
      <div className="ct-menu">
        <div
          className="ct-menu__list"
          role="listbox"
          id={id}
          aria-label={props.text.startsWith("@") ? "Link to" : "Add a block"}
        >
          {props.items.map((block, i) => (
            <div
              key={block.id}
              id={optionId(id, i)}
              role="option"
              aria-selected={i === index}
              className="ct-menu__item"
              data-focused={i === index || undefined}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => props.command(block)}
            >
              <block.Icon size={16} aria-hidden="true" />
              <span className="ct-menu__item-label">{block.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
