import type { Editor as TiptapEditor } from "@tiptap/core";
import type { Node } from "@tiptap/pm/model";
import { type EditorValue, linksOf } from "./document";

export type IsLinkDone = (href: string) => boolean | undefined;

function eachLine(
  doc: Node,
  isLinkDone: IsLinkDone,
  visit: (line: Node, pos: number, href: string, isDone: boolean) => void,
) {
  doc.descendants((node, pos) => {
    if (node.type.name !== "taskItem") return;
    for (const href of linksOf(node.toJSON() as EditorValue)) {
      const isDone = isLinkDone(href);
      if (isDone !== undefined) return visit(node, pos, href, isDone);
    }
  });
}

/** Keeps checklist lines in step with what they link to. */
export class LinkedLines {
  private known = new Map<string, boolean>();

  show(editor: TiptapEditor, isLinkDone: IsLinkDone) {
    const { tr, doc } = editor.state;
    this.known.clear();
    eachLine(doc, isLinkDone, (line, pos, href, isDone) => {
      this.known.set(href, isDone);
      if (line.attrs.checked !== isDone)
        tr.setNodeMarkup(pos, undefined, { ...line.attrs, checked: isDone });
    });
    if (tr.docChanged)
      editor.view.dispatch(
        tr.setMeta("preventUpdate", true).setMeta("addToHistory", false),
      );
  }

  changed(editor: TiptapEditor, isLinkDone: IsLinkDone): [string, boolean][] {
    const ticked = new Map<string, boolean>();
    let hasNewLine = false;
    eachLine(editor.state.doc, isLinkDone, (line, _pos, href) => {
      const before = this.known.get(href);
      if (before === undefined) hasNewLine = true;
      else if (before !== line.attrs.checked) ticked.set(href, !before);
    });
    ticked.forEach((isDone, href) => this.known.set(href, isDone));
    if (hasNewLine && ticked.size === 0) this.show(editor, isLinkDone);
    return [...ticked];
  }
}
