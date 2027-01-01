import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { EditorContent, useEditor } from "@tiptap/react";
import { UnfoldVertical } from "lucide-react";
import {
  type ComponentProps,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { StringsContext } from "../provider/ui-provider";
import { flushSync } from "react-dom";
import { cx } from "../utils/cx";
import { useIsBrowser } from "../utils/use-is-browser";
import { contentExtensions, type EditorValue } from "./document";
import { ImageBlock } from "./images";
import { mergePages, type PageChange, type PagePart } from "./merge";

export interface DocumentDiffProps extends Omit<ComponentProps<"div">, "children"> {
  /** What it's for, such as "What changed". For screen readers. */
  "aria-label": string;
  /** The old version, from an `Editor` */
  before: EditorValue | null | undefined;
  /** The new version, from an `Editor` */
  after: EditorValue | null | undefined;
  /** Folds the parts that stayed the same. A press opens them. */
  isFolded?: boolean;
  /** Turns an address from `onAddImage` into one the browser can open, for private images */
  onLoadImage?: (src: string) => Promise<string>;
  /**
   * Loads images from the web. Without it their address shows instead. Turn it off for text from
   * an agent: loading an image tells its owner that someone looked.
   */
  allowsWebImages?: boolean;
}

const Changes = Extension.create<{ changes: PageChange[]; says: Record<string, string> }>(
  {
    name: "changes",
    addOptions: () => ({ changes: [], says: {} }),
    addProseMirrorPlugins() {
      const { changes, says } = this.options;
      return [
        new Plugin({
          props: {
            decorations: ({ doc }) =>
              DecorationSet.create(
                doc,
                changes.map(({ from, to, kind, isInline }) =>
                  isInline
                    ? Decoration.inline(from, to, {
                        nodeName: kind === "removed" ? "del" : "ins",
                      })
                    : Decoration.node(from, to, {
                        "data-change": kind,
                        "data-says": says[kind],
                      }),
                ),
              ),
          },
        }),
      ];
    },
  },
);

function Part({
  part: { value, changes },
  onLoadImage,
  allowsWebImages,
}: Pick<DocumentDiffProps, "onLoadImage" | "allowsWebImages"> & { part: PagePart }) {
  const strings = useContext(StringsContext);
  const load = useRef(onLoadImage);
  useEffect(() => {
    load.current = onLoadImage;
  });
  const says = {
    added: strings.addedLabel,
    removed: strings.removedLabel,
    changed: strings.changedLabel,
  };
  const editor = useEditor(
    {
      extensions: [
        ...contentExtensions.filter(({ name }) => name !== "image"),
        ImageBlock.configure({
          load: (src) => load.current?.(src) ?? Promise.resolve(src),
          hidesWeb: !allowsWebImages,
        }),
        Changes.configure({ changes, says }),
      ],
      content: value,
      editable: false,
      editorProps: {
        attributes: { class: "ct-editor__text", role: "document", tabindex: "-1" },
        handleClick: (_view, _at, event) => {
          const href = (event.target as HTMLElement).closest("a")?.getAttribute("href");
          if (!href) return false;
          event.preventDefault();
          window.open(href, "_blank", "noopener,noreferrer");
          return true;
        },
      },
    },
    [value, allowsWebImages],
  );
  return <EditorContent editor={editor} />;
}

const WORTH_FOLDING = 3;

/**
 * What changed between two versions of a page made with `Editor`, shown on the page itself:
 * new words underlined, old ones struck through, and tables, checklists and images in place. For
 * code and plain text use `Diff`.
 *
 * @example
 * <DocumentDiff
 *   aria-label="What changed"
 *   before={fromMarkdown("# Trip\n\nLeave on Friday.\n\n- [ ] Pack")}
 *   after={fromMarkdown("# Trip\n\nLeave on Saturday morning.\n\n- [x] Pack\n- [ ] Book a taxi")}
 * />
 */
export function DocumentDiff({
  before,
  after,
  isFolded = true,
  onLoadImage,
  allowsWebImages = true,
  className,
  ...props
}: DocumentDiffProps) {
  const strings = useContext(StringsContext);
  const isBrowser = useIsBrowser();
  const parts = useMemo(() => mergePages(before, after), [before, after]);
  const [opened, setOpened] = useState({ parts, at: [] as number[] });
  const isOpen = (i: number) => opened.parts === parts && opened.at.includes(i);
  const open = (i: number, box: HTMLElement) => {
    flushSync(() =>
      setOpened({ parts, at: opened.parts === parts ? [...opened.at, i] : [i] }),
    );
    const part = box.children[i] as HTMLElement;
    part.tabIndex = -1;
    part.focus({ preventScroll: true });
  };
  if (!parts.some(({ isChanged }) => isChanged))
    return (
      <div role="group" {...props} className={cx("ct-document-diff", className)}>
        <p className="ct-document-diff__empty">{strings.nothingChanged}</p>
      </div>
    );
  return (
    <div
      role="group"
      {...props}
      className={cx("ct-editor", "ct-document-diff", className)}
      data-readonly
    >
      {parts.map((part, i) =>
        isFolded && !part.isChanged && part.count >= WORTH_FOLDING && !isOpen(i) ? (
          <button
            key={i}
            type="button"
            className="ct-unfold"
            onClick={(event) => open(i, event.currentTarget.parentElement!)}
          >
            <UnfoldVertical size={14} aria-hidden="true" />
            {part.count} {strings.unchangedLabel}
          </button>
        ) : (
          isBrowser && (
            <Part
              key={i}
              part={part}
              onLoadImage={onLoadImage}
              allowsWebImages={allowsWebImages}
            />
          )
        ),
      )}
    </div>
  );
}
