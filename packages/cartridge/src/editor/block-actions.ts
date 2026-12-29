import { type Editor as TiptapEditor, Extension } from "@tiptap/core";
import { NodeSelection, TextSelection } from "@tiptap/pm/state";
import { BLOCKS } from "./blocks";

/** Where the block starts that the cursor is in, counting only the page's own blocks. */
export function currentBlock(editor: TiptapEditor): number {
  const { $from } = editor.state.selection;
  return $from.depth === 0 ? $from.pos : $from.before(1);
}

const blockAt = (editor: TiptapEditor, pos: number) => editor.state.doc.nodeAt(pos);

export function selectBlock(editor: TiptapEditor, pos: number) {
  const { tr, doc } = editor.state;
  editor.view.dispatch(tr.setSelection(NodeSelection.create(doc, pos)));
}

export function moveBlock(editor: TiptapEditor, pos: number, by: 1 | -1): boolean {
  const { doc, tr, selection } = editor.state;
  const node = blockAt(editor, pos);
  const beside =
    by === 1 ? doc.nodeAt(pos + (node?.nodeSize ?? 0)) : doc.resolve(pos).nodeBefore;
  if (!node || !beside) return false;
  const target = by === 1 ? pos + beside.nodeSize : pos - beside.nodeSize;
  tr.delete(pos, pos + node.nodeSize).insert(target, node);
  const cursor = Math.min(selection.from + target - pos, tr.doc.content.size);
  if (selection instanceof TextSelection)
    tr.setSelection(TextSelection.near(tr.doc.resolve(Math.max(0, cursor))));
  editor.view.dispatch(tr.scrollIntoView());
  return true;
}

export function duplicateBlock(editor: TiptapEditor, pos: number): boolean {
  const node = blockAt(editor, pos);
  if (!node) return false;
  editor.view.dispatch(editor.state.tr.insert(pos + node.nodeSize, node));
  return true;
}

export function deleteBlock(editor: TiptapEditor, pos: number): boolean {
  const node = blockAt(editor, pos);
  if (!node) return false;
  return editor.commands.deleteRange({ from: pos, to: pos + node.nodeSize });
}

export const canTurn = (editor: TiptapEditor, pos: number) =>
  !["table", "image", "horizontalRule"].includes(blockAt(editor, pos)?.type.name ?? "");

export const TURN_INTO = BLOCKS.filter(({ id }) => id !== "table" && id !== "divider");

export function turnInto(editor: TiptapEditor, pos: number, id: string) {
  const { doc } = editor.state;
  const node = blockAt(editor, pos);
  if (!node) return;
  const inside = TextSelection.between(
    doc.resolve(pos + 1),
    doc.resolve(pos + node.nodeSize - 1),
  );
  editor.view.dispatch(editor.state.tr.setSelection(inside));
  editor.chain().focus().clearNodes().run();
  const { from } = editor.state.selection;
  if (id !== "text") TURN_INTO.find((block) => block.id === id)?.insert(editor, null);
  editor.commands.setTextSelection(Math.min(from, editor.state.doc.content.size));
}

export const BlockKeys = Extension.create({
  name: "blockKeys",
  addKeyboardShortcuts: () => ({
    "Alt-Shift-ArrowUp": ({ editor }) => moveBlock(editor, currentBlock(editor), -1),
    "Alt-Shift-ArrowDown": ({ editor }) => moveBlock(editor, currentBlock(editor), 1),
    "Mod-d": ({ editor }) => duplicateBlock(editor, currentBlock(editor)),
  }),
});
