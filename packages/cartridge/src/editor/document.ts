import type { JSONContent } from "@tiptap/core";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { MarkdownManager } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { ImageBlock } from "./images";

/** What an `Editor` holds. Save it as JSON; it is the original, and Markdown is a copy. */
export type EditorValue = JSONContent;

/** One line of a checklist. */
export interface ChecklistLine {
  text: string;
  isDone: boolean;
}

const SAFE_LINK = /^(https?:|mailto:|tel:|\/(?!\/))/i;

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
];

let manager: MarkdownManager | undefined;
const markdown = () =>
  (manager ??= new MarkdownManager({ extensions: contentExtensions }));

/** The Markdown copy of what an `Editor` holds, for search, export and agents. */
export function toMarkdown(value: EditorValue): string {
  return markdown().serialize(value).trim();
}

/** Turns Markdown into something an `Editor` can open. */
export function fromMarkdown(text: string): EditorValue {
  return markdown().parse(text);
}

const plainText = (node: EditorValue): string =>
  node.text ?? (node.content ?? []).map(plainText).join("");

/** Every checklist line in the page, in order. */
export function checklistOf(value: EditorValue): ChecklistLine[] {
  const inside = (value.content ?? []).flatMap(checklistOf);
  if (value.type !== "taskItem") return inside;
  const text = (value.content ?? [])
    .filter((child) => child.type === "paragraph")
    .map(plainText)
    .join(" ")
    .trim();
  return [{ text, isDone: value.attrs?.checked === true }, ...inside];
}
