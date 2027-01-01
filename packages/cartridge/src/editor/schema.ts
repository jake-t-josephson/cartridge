import { getSchema } from "@tiptap/core";
import type { ContentMatch } from "@tiptap/pm/model";
import { contentExtensions, type EditorValue } from "./document";
import { tidy } from "./markdown-text";

let schema: ReturnType<typeof getSchema> | undefined;
export const pageSchema = () => (schema ??= getSchema(contentExtensions));

/** Whether a block may hold the blocks it has. One the editor doesn't know may hold anything. */
export function canHold({ type, content = [] }: EditorValue): boolean {
  const { nodes } = pageSchema();
  let match: ContentMatch | undefined = nodes[type ?? ""]?.contentMatch;
  if (!match || content.some((child) => !nodes[child.type ?? ""])) return true;
  for (const child of content) {
    const next: ContentMatch | null = match.matchType(nodes[child.type!]!);
    if (!next) return false;
    match = next;
  }
  return match.validEnd;
}

function known(node: EditorValue): EditorValue[] {
  const { nodes, marks } = pageSchema();
  if (node.type === "text" && !node.text) return [];
  const content = node.content?.flatMap(known);
  if (!nodes[node.type ?? ""]) return content ?? [];
  return [
    {
      ...node,
      ...(content && { content }),
      ...(node.marks && { marks: node.marks.filter(({ type }) => marks[type]) }),
    },
  ];
}

/** A page the editor can open: words in blocks or looks it doesn't know stay, as plain ones. */
export function readable<Value extends EditorValue | null | undefined>(
  value: Value,
): Value | EditorValue {
  if (!value) return value;
  try {
    pageSchema().nodeFromJSON(value);
    return value;
  } catch {
    const [page] = known(value).flatMap(tidy);
    return page ?? value;
  }
}
