import type { Editor as TiptapEditor, JSONContent, Range } from "@tiptap/core";
import {
  ChevronRight,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Info,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  type LucideIcon,
  Minus,
  Pilcrow,
  Quote,
  Table2,
  TriangleAlert,
} from "lucide-react";
import type { ComponentType } from "react";
import type { EditorBlock, EditorLink } from "./editor";

export interface Block {
  id: string;
  label: string;
  words: string;
  Icon: ComponentType<{ size?: number }>;
  /** `null` keeps the words, and changes the block they are in */
  insert: (editor: TiptapEditor, range: Range | null) => void;
}

const start = (editor: TiptapEditor, range: Range | null) =>
  range ? editor.chain().focus().deleteRange(range) : editor.chain().focus();

function insertToggle(editor: TiptapEditor, range: Range | null) {
  start(editor, range).run();
  const { $from } = editor.state.selection;
  const { content } = $from.parent.toJSON() as JSONContent;
  const title = $from.parent.isTextblock ? content : undefined;
  const at = $from.depth > 0 ? { from: $from.before(), to: $from.after() } : $from.pos;
  editor
    .chain()
    .insertContentAt(at, {
      type: "toggle",
      content: [{ type: "toggleTitle", content: title }, { type: "paragraph" }],
    })
    .setTextSelection(
      (typeof at === "number" ? at : at.from) + 2 + $from.parent.content.size,
    )
    .run();
}

const callout = (id: string, label: string, tone: string, Icon: LucideIcon): Block => ({
  id,
  label,
  words: "box note important info tip alert",
  Icon,
  insert: (editor, range) => start(editor, range).wrapIn("callout", { tone }).run(),
});

const heading = (level: 1 | 2 | 3, Icon: LucideIcon): Block => ({
  id: `heading-${level}`,
  label: `Heading ${level}`,
  words: "title section",
  Icon,
  insert: (editor, range) => start(editor, range).setNode("heading", { level }).run(),
});

export const BLOCKS: Block[] = [
  {
    id: "text",
    label: "Text",
    words: "paragraph plain",
    Icon: Pilcrow,
    insert: (editor, range) => start(editor, range).setParagraph().run(),
  },
  heading(1, Heading1),
  heading(2, Heading2),
  heading(3, Heading3),
  {
    id: "checklist",
    label: "Checklist",
    words: "todo task checkbox",
    Icon: ListChecks,
    insert: (editor, range) => start(editor, range).toggleTaskList().run(),
  },
  {
    id: "bullets",
    label: "Bulleted list",
    words: "unordered points",
    Icon: List,
    insert: (editor, range) => start(editor, range).toggleBulletList().run(),
  },
  {
    id: "numbers",
    label: "Numbered list",
    words: "ordered steps",
    Icon: ListOrdered,
    insert: (editor, range) => start(editor, range).toggleOrderedList().run(),
  },
  {
    id: "toggle",
    label: "Toggle",
    words: "collapse hide details accordion",
    Icon: ChevronRight,
    insert: insertToggle,
  },
  callout("callout", "Callout", "info", Info),
  callout("warning", "Warning", "warning", TriangleAlert),
  {
    id: "table",
    label: "Table",
    words: "grid rows columns",
    Icon: Table2,
    insert: (editor, range) =>
      start(editor, range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    id: "quote",
    label: "Quote",
    words: "blockquote",
    Icon: Quote,
    insert: (editor, range) => start(editor, range).toggleBlockquote().run(),
  },
  {
    id: "code",
    label: "Code",
    words: "snippet",
    Icon: Code2,
    insert: (editor, range) => start(editor, range).toggleCodeBlock().run(),
  },
  {
    id: "divider",
    label: "Divider",
    words: "line rule separator",
    Icon: Minus,
    insert: (editor, range) => start(editor, range).setHorizontalRule().run(),
  },
];

const image = (pickImages: () => void): Block => ({
  id: "image",
  label: "Image",
  words: "picture photo upload",
  Icon: ImagePlus,
  insert: (editor, range) => {
    start(editor, range).run();
    pickImages();
  },
});

const matching = (wanted: string, links: EditorLink[], most: number): Block[] =>
  links
    .filter(({ label }) => label.toLowerCase().includes(wanted))
    .slice(0, most)
    .map(({ label, href }) => ({
      id: `link-${href}`,
      label,
      words: "",
      Icon: Link2,
      insert: (editor, range) =>
        start(editor, range)
          .insertContent([
            { type: "text", text: label, marks: [{ type: "link", attrs: { href } }] },
            { type: "text", text: " " },
          ])
          .run(),
    }));

const own = ({ id, label, words = "", Icon, onInsert }: EditorBlock): Block => ({
  id: `own-${id}`,
  label,
  words,
  Icon,
  insert: (editor, range) => {
    start(editor, range).run();
    const make = async () => onInsert();
    void make().then(
      (content) => {
        if (content && !editor.isDestroyed)
          editor.chain().focus().insertContent(content).run();
      },
      () => undefined,
    );
  },
});

const clean = (query: string) => query.trim().toLowerCase();

export function findBlocks(
  query: string,
  links: EditorLink[],
  pickImages?: () => void,
  extra: EditorBlock[] = [],
): Block[] {
  const wanted = clean(query);
  const all = [...extra.map(own), ...BLOCKS, ...(pickImages ? [image(pickImages)] : [])];
  const blocks = all.filter(({ label, words }) =>
    `${label} ${words}`.toLowerCase().includes(wanted),
  );
  return [...blocks, ...(wanted ? matching(wanted, links, 5) : [])];
}

export const findLinks = (query: string, links: EditorLink[]): Block[] =>
  matching(clean(query), links, 8);
