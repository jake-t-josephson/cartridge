import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect, useId, useRef, useState, type RefAttributes } from "react";
import { cx } from "../utils/cx";
import { BlockMenu, type BlockMenuState, blockMenu, optionId } from "./block-menu";
import { findBlocks } from "./blocks";
import { contentExtensions, type EditorValue } from "./document";
import { ImageBlock, ImagesWaiting, addImages, hasWords, imagesIn } from "./images";
import { type IsLinkDone, LinkedLines } from "./linked-lines";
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
  /** Whether what an address points to is finished, or `undefined` if it isn't something you can finish. A checklist line linking there shows this instead of its own tick. Keep the same function until an answer changes. */
  isLinkDone?: IsLinkDone;
  /** Runs when someone ticks or unticks such a line, so you can finish the real thing */
  onLinkDoneChange?: (href: string, isDone: boolean) => void;
  /** Saves an image someone adds, and returns the address to keep in the page. Without it people can't add images. If it fails, tell them why. */
  onAddImage?: (file: File) => Promise<string>;
  /** Turns an address from `onAddImage` into one the browser can open, for private images */
  onLoadImage?: (src: string) => Promise<string>;
  /** Shows the text without letting anyone change it */
  isReadOnly?: boolean;
  /** Puts the cursor in it as soon as it appears */
  shouldFocusOnOpen?: boolean;
  className?: string;
}

/**
 * Writing with headings, checklists, tables and links. Typing `/` adds a block, and Markdown
 * such as `# ` or `- ` works as you type. With `onAddImage`, images can be picked, pasted or
 * dropped in. For a short plain note use `TextArea`.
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
  isLinkDone,
  onLinkDoneChange,
  onAddImage,
  onLoadImage,
  isReadOnly = false,
  shouldFocusOnOpen = false,
  className,
  ref,
}: EditorProps) {
  const menuId = useId();
  const [menu, setMenu] = useState<BlockMenuState | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const canAddImages = Boolean(onAddImage) && !isReadOnly;
  const pickImages = () => picker.current?.click();
  const [linkedLines] = useState(() => new LinkedLines());
  const now = {
    onChange,
    links,
    onLinkPress,
    isLinkDone,
    onLinkDoneChange,
    onAddImage,
    onLoadImage,
  };
  const latest = useRef(now);
  useEffect(() => {
    latest.current = now;
  });

  const editor = useEditor({
    extensions: [
      ...contentExtensions.filter(({ name }) => name !== "image"),
      ImageBlock.configure({
        load: (src) => latest.current.onLoadImage?.(src) ?? Promise.resolve(src),
      }),
      ImagesWaiting,
      Placeholder.configure({ placeholder: placeholder ?? "" }),
      blockMenu({
        find: (query) =>
          findBlocks(
            query,
            latest.current.links,
            latest.current.onAddImage && pickImages,
          ),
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
      handlePaste: (_view, event) => {
        const images = imagesIn(event.clipboardData?.files);
        const save = latest.current.onAddImage;
        if (!save || images.length === 0) return false;
        if (hasWords(event.clipboardData?.getData("text/html") ?? "")) return false;
        void addImages(editor, images, save);
        return true;
      },
      handleDrop: (view, event) => {
        const files = event.dataTransfer?.files;
        if (view.dragging || !files?.length) return false;
        event.preventDefault();
        const images = imagesIn(files);
        const save = latest.current.onAddImage;
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
        if (save && images.length > 0) void addImages(editor, images, save, at?.pos);
        return true;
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
    onUpdate: ({ editor: e }) => {
      const { isLinkDone: isDone, onLinkDoneChange: tell } = latest.current;
      const ticked = isDone ? linkedLines.changed(e, isDone) : [];
      latest.current.onChange?.(e.getJSON());
      ticked.forEach(([href, done]) => tell?.(href, done));
    },
  });

  useEffect(() => {
    if (isLinkDone) linkedLines.show(editor, isLinkDone);
  }, [editor, isLinkDone, linkedLines]);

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
      {!isReadOnly && (
        <EditorToolbar
          editor={editor}
          pickImages={canAddImages ? pickImages : undefined}
        />
      )}
      {canAddImages && (
        <input
          ref={picker}
          type="file"
          accept="image/*"
          multiple
          hidden
          aria-label="Choose images"
          onChange={(event) => {
            const images = imagesIn(event.target.files);
            event.target.value = "";
            if (onAddImage && images.length > 0)
              void addImages(editor, images, onAddImage);
          }}
        />
      )}
      <EditorContent editor={editor} />
      {menu && <BlockMenu id={menuId} {...menu} />}
    </div>
  );
}
