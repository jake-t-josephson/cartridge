import type { Editor as TiptapEditor } from "@tiptap/core";
import type { Node } from "@tiptap/pm/model";
import { type EditorValue, linksOf } from "./document";

export type IsLinkDone = (href: string) => boolean | undefined;

interface LinkedLine {
  line: Node;
  pos: number;
  href: string;
  isDone: boolean;
}

function linesOf(doc: Node, isLinkDone: IsLinkDone) {
  const lines: LinkedLine[] = [];
  doc.descendants((line, pos) => {
    if (line.type.name !== "taskItem") return;
    for (const href of linksOf(line.toJSON() as EditorValue)) {
      const isDone = isLinkDone(href);
      if (isDone === undefined) continue;
      lines.push({ line, pos, href, isDone });
      return;
    }
  });
  return lines;
}

const countOf = (lines: LinkedLine[], href: string) =>
  lines.filter((line) => line.href === href).length;

/** Keeps checklist lines in step with what they link to. */
export class LinkedLines {
  private known = new Map<string, { isDone: boolean; count: number }>();

  show(editor: TiptapEditor, isLinkDone: IsLinkDone) {
    const { tr, doc } = editor.state;
    const lines = linesOf(doc, isLinkDone);
    this.known.clear();
    for (const { line, pos, href, isDone } of lines) {
      this.known.set(href, { isDone, count: countOf(lines, href) });
      if (line.attrs.checked !== isDone)
        tr.setNodeMarkup(pos, undefined, { ...line.attrs, checked: isDone });
    }
    if (tr.docChanged)
      editor.view.dispatch(
        tr.setMeta("preventUpdate", true).setMeta("addToHistory", false),
      );
  }

  /** What people ticked. A line that was split, pasted or removed doesn't count. */
  changed(editor: TiptapEditor, isLinkDone: IsLinkDone): [string, boolean][] {
    const lines = linesOf(editor.state.doc, isLinkDone);
    const ticked = new Map<string, boolean>();
    let hasMoved = false;
    for (const { line, href } of lines) {
      const before = this.known.get(href);
      if (before?.count !== countOf(lines, href)) hasMoved = true;
      else if (before.isDone !== line.attrs.checked) ticked.set(href, !before.isDone);
    }
    const isGone = [...this.known.keys()].some((href) => !countOf(lines, href));
    if (ticked.size || hasMoved || isGone)
      this.show(editor, (href) => ticked.get(href) ?? isLinkDone(href));
    return [...ticked];
  }
}
