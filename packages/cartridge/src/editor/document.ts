import type { JSONContent } from "@tiptap/core";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { MarkdownManager } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { ImageBlock } from "./images";
import { holdMeaning, release, tidy } from "./markdown-text";
import { Callout, HTML_IN_MARKDOWN, Highlight, Toggle, ToggleTitle } from "./rich-blocks";

/** What an `Editor` holds. Save it as JSON; it is the original, and Markdown is a copy. */
export type EditorValue = JSONContent;

/** One line of a checklist. */
export interface ChecklistLine {
  text: string;
  isDone: boolean;
  /** Every address the line links to */
  links: string[];
}

export const SAFE_LINK = /^(https?:|mailto:|tel:|\/(?![/\\\s]))/i;

export const contentExtensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: {
      openOnClick: false,
      defaultProtocol: "https",
      isAllowedUri: (url) => SAFE_LINK.test(url),
      HTMLAttributes: { class: "ct-link", target: null, rel: "noopener noreferrer" },
    },
  }),
  TaskList,
  TaskItem.configure({
    nested: true,
    a11y: { checkboxLabel: (node) => node.textContent || "Empty line" },
  }),
  TableKit.configure({ table: { resizable: false } }),
  ImageBlock,
  Callout,
  Toggle,
  ToggleTitle,
  Highlight,
  ...HTML_IN_MARKDOWN,
];

let manager: MarkdownManager | undefined;
const markdown = () =>
  (manager ??= new MarkdownManager({ extensions: contentExtensions }));

/** The Markdown copy of what an `Editor` holds, for search, export and agents. */
export function toMarkdown(value: EditorValue): string {
  return release(markdown().serialize(holdMeaning(value))).trim();
}

/** Turns Markdown into something an `Editor` can open. */
export function fromMarkdown(text: string): EditorValue {
  return tidy(markdown().parse(text))[0]!;
}

const plainText = (node: EditorValue): string =>
  node.text ?? (node.content ?? []).map(plainText).join("");

const paragraphsOf = (line: EditorValue) =>
  (line.content ?? []).filter((child) => child.type === "paragraph");

/** Every address a checklist line links to, leaving out lines nested under it. */
export const linksOf = (line: EditorValue): string[] =>
  paragraphsOf(line)
    .flatMap((paragraph) => paragraph.content ?? [])
    .flatMap(({ marks }) => marks ?? [])
    .filter(({ type }) => type === "link")
    .map(({ attrs }) => String(attrs?.href));

/** Every checklist line in the page, in order. */
export function checklistOf(value: EditorValue): ChecklistLine[] {
  const inside = (value.content ?? []).flatMap(checklistOf);
  if (value.type !== "taskItem") return inside;
  const text = paragraphsOf(value).map(plainText).join(" ").trim();
  const isDone = value.attrs?.checked === true;
  return [{ text, isDone, links: linksOf(value) }, ...inside];
}

function linkLine(line: EditorValue, href: string): EditorValue {
  const link = { type: "link", attrs: { href } };
  const first = line.content?.findIndex(({ type }) => type === "paragraph") ?? -1;
  const hasLinks = linksOf(line).length > 0;
  return {
    ...line,
    content: line.content?.map((child, index) => {
      if (index !== first) return child;
      const words = child.content ?? [];
      return {
        ...child,
        content: hasLinks
          ? [
              ...words,
              { type: "text", text: " " },
              { type: "text", text: "Open", marks: [link] },
            ]
          : words.map((word) =>
              word.type === "text"
                ? { ...word, marks: [...(word.marks ?? []), link] }
                : word,
            ),
      };
    }),
  };
}

/** Links checklist lines, by their place in `checklistOf`. A line that already has a link keeps it and gets another at the end. */
export function linkChecklist(
  value: EditorValue,
  links: Record<number, string>,
): EditorValue {
  let index = -1;
  const visit = (node: EditorValue): EditorValue => {
    const href = node.type === "taskItem" ? links[++index] : undefined;
    const next = node.content ? { ...node, content: node.content.map(visit) } : node;
    return href ? linkLine(next, href) : next;
  };
  return visit(value);
}
