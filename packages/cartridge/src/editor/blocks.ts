import type { Editor as TiptapEditor, Range } from "@tiptap/core";
import {
  Code2,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  type LucideIcon,
  Minus,
  Pilcrow,
  Quote,
  Table2,
} from "lucide-react";
import type { EditorLink } from "./editor";

export interface Block {
  id: string;
  label: string;
  words: string;
  Icon: LucideIcon;
  insert: (editor: TiptapEditor, range: Range) => void;
}

const start = (editor: TiptapEditor, range: Range) =>
  editor.chain().focus().deleteRange(range);

const heading = (level: 1 | 2 | 3, Icon: LucideIcon): Block => ({
  id: `heading-${level}`,
  label: `Heading ${level}`,
  words: "title section",
  Icon,
  insert: (editor, range) => start(editor, range).setNode("heading", { level }).run(),
});

const BLOCKS: Block[] = [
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

export function findBlocks(
  query: string,
  links: EditorLink[],
  pickImages?: () => void,
): Block[] {
  const wanted = query.trim().toLowerCase();
  const all = pickImages ? [...BLOCKS, image(pickImages)] : BLOCKS;
  const blocks = all.filter(({ label, words }) =>
    `${label} ${words}`.toLowerCase().includes(wanted),
  );
  const pages = links
    .filter(({ label }) => wanted !== "" && label.toLowerCase().includes(wanted))
    .slice(0, 5)
    .map(({ label, href }) => ({
      id: `link-${href}`,
      label,
      words: "",
      Icon: Link2,
      insert: (editor: TiptapEditor, range: Range) =>
        start(editor, range)
          .insertContent([
            { type: "text", text: label, marks: [{ type: "link", attrs: { href } }] },
            { type: "text", text: " " },
          ])
          .run(),
    }));
  return [...blocks, ...pages];
}
