import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ComponentType,
  type RefObject,
} from "react";
import { cx } from "../utils/cx";
import { useIsBrowser } from "../utils/use-is-browser";
import { useIsInside } from "../utils/use-is-inside";
import { useIsPhone } from "../utils/use-is-phone";
import { BlockKeys } from "./block-actions";
import { BlockHandle } from "./block-handle";
import { BlockMenu, type BlockMenuState, blockMenu, optionId } from "./block-menu";
import { findBlocks, findLinks } from "./blocks";
import { contentExtensions, type EditorValue, fromMarkdown } from "./document";
import { FloatingBar } from "./floating-bar";
import { ImageBlock, ImagesWaiting, addImages, hasWords, imagesIn } from "./images";
import { type IsLinkDone, LinkedLines } from "./linked-lines";
import { readable } from "./schema";
import { EditorToolbar, SelectionToolbar } from "./toolbar";

/** Something people can link to by typing `/` and part of its name. */
export interface EditorLink {
  label: string;
  href: string;
}

/** A choice of your own in the `/` menu, such as a new page. */
export interface EditorBlock {
  id: string;
  label: string;
  /** Other words people may type to find it */
  words?: string;
  Icon: ComponentType<{ size?: number }>;
  /** Runs when it's picked. What it returns goes where the cursor is. */
  onInsert: () => EditorValue | void | Promise<EditorValue | void>;
}

export interface EditorProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange" | "placeholder"
> {
  /** What it's for, such as "Page". For screen readers. */
  "aria-label": string;
  /** What it starts with. To open something else, change its `key`. */
  defaultValue?: EditorValue | null;
  /** Runs after every change. Wait for a pause before you save. */
  onChange?: (value: EditorValue) => void;
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
  /** Your own pages, offered after `@` and in the `/` menu */
  links?: EditorLink[];
  /** Your own choices, first in the `/` menu */
  blocks?: EditorBlock[];
  /** Makes it part of the page, for a page that is mostly writing: no bar on top, a small one over the words you pick, and a handle beside each block to move or change it. On a phone the bar shows on one line while someone is writing. Don't put it in a `Card`. */
  isPlain?: boolean;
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
}

const MARKDOWN = [
  /^#{1,3} \S/m,
  /^\s*[-*] (\[[ x]\] )?\S.*\n\s*[-*] /m,
  /^1\. \S.*\n2\. /m,
  /^```/m,
  /^> \S/m,
  /\*\*\S[^*\n]*\*\*/,
  /\[[^\]\n]+\]\([^)\s]+\)/,
  /^\|.*\|\n\|[ :|-]+\|/m,
];
const looksLikeMarkdown = (text: string) => MARKDOWN.some((mark) => mark.test(text));

/** Google Docs marks the lines of a checklist in its own way. */
function withChecklists(html: string) {
  if (!html.includes("checkbox")) return html;
  const page = new DOMParser().parseFromString(html, "text/html");
  page.querySelectorAll('li[role="checkbox"]').forEach((line) => {
    line.querySelector(":scope > img")?.remove();
    line.setAttribute("data-type", "taskItem");
    line.setAttribute(
      "data-checked",
      String(line.getAttribute("aria-checked") === "true"),
    );
    line.parentElement?.setAttribute("data-type", "taskList");
  });
  return page.body.innerHTML;
}

/**
 * Writing with headings, checklists, tables and links. Typing `/` adds a block, and Markdown
 * such as `# ` or `- ` works as you type. With `onAddImage`, images can be picked, pasted or
 * dropped in. Markdown can be pasted, `@` links to one of your `links`, and Alt+Shift with an
 * arrow moves a block. For a short plain note use `TextArea`.
 *
 * @example
 * <Editor
 *   aria-label="Page"
 *   placeholder="Write something, or type / to add a block"
 *   onChange={(value) => console.log(value)}
 * />
 *
 * @example
 * <Editor
 *   aria-label="Page"
 *   isPlain
 *   blocks={[{ id: "today", label: "Today's date", Icon: () => null, onInsert: () => ({ type: "text", text: "January 12" }) }]}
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
  links,
  blocks,
  isPlain = false,
  onLinkPress,
  isLinkDone,
  onLinkDoneChange,
  onAddImage,
  onLoadImage,
  isReadOnly = false,
  shouldFocusOnOpen,
  className,
  ref,
  ...props
}: EditorProps) {
  const isBrowser = useIsBrowser();
  const box = useRef<HTMLDivElement>(null);
  return (
    <div
      {...props}
      ref={(node) => {
        box.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      className={cx("ct-editor", className)}
      data-readonly={isReadOnly || undefined}
      data-plain={isPlain || undefined}
    >
      {isBrowser && (
        <Writing
          box={box}
          aria-label={label}
          defaultValue={defaultValue}
          onChange={onChange}
          placeholder={placeholder}
          links={links}
          blocks={blocks}
          isPlain={isPlain}
          onLinkPress={onLinkPress}
          isLinkDone={isLinkDone}
          onLinkDoneChange={onLinkDoneChange}
          onAddImage={onAddImage}
          onLoadImage={onLoadImage}
          isReadOnly={isReadOnly}
          shouldFocusOnOpen={shouldFocusOnOpen}
        />
      )}
    </div>
  );
}

function Writing({
  box,
  "aria-label": label,
  defaultValue,
  onChange,
  placeholder,
  links = [],
  blocks = [],
  isPlain = false,
  onLinkPress,
  isLinkDone,
  onLinkDoneChange,
  onAddImage,
  onLoadImage,
  isReadOnly = false,
  shouldFocusOnOpen = false,
}: EditorProps & { box: RefObject<HTMLDivElement | null> }) {
  const menuId = useId();
  const isPhone = useIsPhone();
  const isBare = isPlain && !isPhone;
  const isWriting = useIsInside(box, isPlain && isPhone && !isReadOnly);
  const [menu, setMenu] = useState<BlockMenuState | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const canAddImages = Boolean(onAddImage) && !isReadOnly;
  const pickImages = () => picker.current?.click();
  const [linkedLines] = useState(() => new LinkedLines());
  const now = {
    placeholder,
    onChange,
    links,
    blocks,
    onLinkPress,
    isLinkDone,
    onLinkDoneChange,
    onAddImage,
    onLoadImage,
  };
  const latest = useRef(now);
  const shownHint = useRef(placeholder);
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
      Placeholder.configure({
        includeChildren: true,
        placeholder: ({ node, editor: { isEmpty } }) => {
          if (node.type.name === "heading") return `Heading ${node.attrs.level}`;
          if (node.type.name === "toggleTitle") return "Toggle";
          return isEmpty ? (latest.current.placeholder ?? "") : "";
        },
      }),
      BlockKeys,
      blockMenu({
        char: "@",
        find: (query) => findLinks(query, latest.current.links),
        show: setMenu,
      }),
      blockMenu({
        char: "/",
        find: (query) =>
          findBlocks(
            query,
            latest.current.links,
            latest.current.onAddImage && pickImages,
            latest.current.blocks,
          ),
        show: setMenu,
      }),
    ],
    content: readable(defaultValue) ?? undefined,
    editable: !isReadOnly,
    autofocus: shouldFocusOnOpen,
    editorProps: {
      attributes: {
        class: "ct-editor__text",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
      },
      transformPastedHTML: withChecklists,
      handlePaste: (view, event) => {
        const text = event.clipboardData?.getData("text/plain") ?? "";
        const isRich = Boolean(event.clipboardData?.getData("text/html"));
        const isCode = view.state.selection.$from.parent.type.spec.code;
        if (!isRich && !isCode && looksLikeMarkdown(text)) {
          const pasted = fromMarkdown(text).content ?? [];
          const isInLine = pasted.length === 1 && pasted[0]!.type === "paragraph";
          editor.commands.insertContent((isInLine && pasted[0]!.content) || pasted);
          return true;
        }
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
    if (isLinkDone && !editor.isDestroyed) linkedLines.show(editor, isLinkDone);
  }, [editor, isLinkDone, linkedLines]);

  useEffect(() => {
    if (editor.isDestroyed || shownHint.current === placeholder) return;
    shownHint.current = placeholder;
    const { tr, selection } = editor.state;
    editor.view.dispatch(tr.setSelection(selection).setMeta("skipTrailingNode", true));
  }, [editor, placeholder]);

  useEffect(() => {
    if (!editor.isDestroyed) editor.setEditable(!isReadOnly, false);
  }, [editor, isReadOnly]);

  useEffect(() => {
    if (editor.isDestroyed) return;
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
    <>
      {!isReadOnly && isBare && (
        <>
          <FloatingBar editor={editor}>
            <SelectionToolbar editor={editor} />
          </FloatingBar>
          <BlockHandle editor={editor} />
        </>
      )}
      {!isReadOnly && !isBare && (!isPlain || isWriting) && (
        <EditorToolbar
          editor={editor}
          extra={blocks}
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
    </>
  );
}
