import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect, useId, useRef, useState, type RefAttributes } from "react";
import { cx } from "../utils/cx";
import { BlockMenu, type BlockMenuState, blockMenu, optionId } from "./block-menu";
import { findBlocks } from "./blocks";
import { contentExtensions, type EditorValue } from "./document";
import { EditorToolbar } from "./toolbar";

/** Something people can link to by typing `/` and part of its name. */
export interface EditorLink {
  label: string;
  href: string;
}

export interface EditorProps extends RefAttributes<HTMLDivElement> {
  /** What it's for, such as "Page". For screen readers. */
  "aria-label": string;
  /** What it starts with. To open something else, change its `key`. */
  defaultValue?: EditorValue | null;
  /** Runs after every change. Wait for a pause before you save. */
  onChange?: (value: EditorValue) => void;
  placeholder?: string;
  /** Your own pages, offered in the `/` menu */
  links?: EditorLink[];
  /** Runs when a link to your own site is pressed, so your router can open it */
  onLinkPress?: (href: string) => void;
  /** Shows the text without letting anyone change it */
  isReadOnly?: boolean;
  /** Puts the cursor in it as soon as it appears */
  shouldFocusOnOpen?: boolean;
  className?: string;
}

/**
 * Writing with headings, checklists, tables and links. Typing `/` adds a block, and Markdown
 * such as `# ` or `- ` works as you type. For a short plain note use `TextArea`.
 *
 * @example
 * <Editor
 *   aria-label="Page"
 *   placeholder="Write something, or type / to add a block"
 *   onChange={(value) => console.log(value)}
 * />
 *
 * @example
 * <Editor aria-label="Brief" isReadOnly defaultValue={fromMarkdown("# Goal\n\n- [ ] Run a 5k")} />
 */
export function Editor({
  "aria-label": label,
  defaultValue,
  onChange,
  placeholder,
  links = [],
  onLinkPress,
  isReadOnly = false,
  shouldFocusOnOpen = false,
  className,
  ref,
}: EditorProps) {
  const menuId = useId();
  const [menu, setMenu] = useState<BlockMenuState | null>(null);
  const latest = useRef({ onChange, links, onLinkPress });
  useEffect(() => {
    latest.current = { onChange, links, onLinkPress };
  });

  const editor = useEditor({
    extensions: [
      ...contentExtensions,
      Placeholder.configure({ placeholder: placeholder ?? "" }),
      blockMenu({
        find: (query) => findBlocks(query, latest.current.links),
        show: setMenu,
      }),
    ],
    content: defaultValue ?? undefined,
    editable: !isReadOnly,
    autofocus: shouldFocusOnOpen,
    editorProps: {
      attributes: {
        class: "ct-editor__text",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
      },
      handleClick: (view, _at, event) => {
        const link = (event.target as HTMLElement).closest("a");
        const href = link?.getAttribute("href");
        if (!href || event.shiftKey || !view.dom.contains(link)) return false;
        event.preventDefault();
        const isOwn = href.startsWith("/");
        if (isOwn && latest.current.onLinkPress && !event.metaKey && !event.ctrlKey)
          latest.current.onLinkPress(href);
        else window.open(href, "_blank", "noopener,noreferrer");
        return true;
      },
    },
    onUpdate: ({ editor: e }) => latest.current.onChange?.(e.getJSON()),
  });

  useEffect(() => {
    editor.setEditable(!isReadOnly, false);
  }, [editor, isReadOnly]);

  useEffect(() => {
    const text = editor.view.dom;
    const isOpen = menu !== null && menu.props.items.length > 0;
    text.setAttribute("aria-readonly", String(isReadOnly));
    if (isOpen) {
      text.setAttribute("aria-controls", menuId);
      text.setAttribute("aria-activedescendant", optionId(menuId, menu.index));
    } else {
      text.removeAttribute("aria-controls");
      text.removeAttribute("aria-activedescendant");
    }
  }, [editor, isReadOnly, menu, menuId]);

  return (
    <div
      ref={ref}
      className={cx("ct-editor", className)}
      data-readonly={isReadOnly || undefined}
    >
      {!isReadOnly && <EditorToolbar editor={editor} />}
      <EditorContent editor={editor} />
      {menu && <BlockMenu id={menuId} {...menu} />}
    </div>
  );
}
