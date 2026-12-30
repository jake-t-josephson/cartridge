import { getSchema } from "@tiptap/core";
import { type ChangeKind, diffLists, likeness, wordsIn } from "../utils/diff";
import { contentExtensions, type EditorValue } from "./document";

/** Where something changed in the page made from both versions. */
export interface PageChange {
  from: number;
  to: number;
  kind: "added" | "removed" | "changed";
  isInline: boolean;
}

export type Node = EditorValue & { change?: PageChange["kind"] };

const ALIKE = 0.35;
const MOST_PAIRS = 40_000;
const isText = ({ type }: Node) => type === "text";
export const holdsText = (node: Node) =>
  ["paragraph", "heading", "codeBlock", "toggleTitle"].includes(node.type ?? "");

const LOOK_ONLY = new Set(["isOpen", "id"]);
export const keyOf = (node: Node): string =>
  JSON.stringify([
    node.type,
    node.text,
    Object.entries(node.attrs ?? {})
      .filter(([name, value]) => !LOOK_ONLY.has(name) && value != null)
      .sort(([a], [b]) => (a < b ? -1 : 1)),
    (node.marks ?? []).map(markKey).sort(),
    (node.content ?? []).map(keyOf),
  ]);
const markKey = ({ type, attrs }: { type: string; attrs?: Record<string, unknown> }) =>
  JSON.stringify([type, attrs?.href]);

const wordsOf = (node: Node): string[] =>
  node.type === "text"
    ? wordsIn(node.text ?? "")
    : node.type === "image"
      ? [String(node.attrs?.src)]
      : (node.content ?? []).flatMap(wordsOf);

const tag = (node: Node, change: PageChange["kind"]): Node => ({ ...node, change });

const alike = (a: Node, b: Node) => {
  if (a.type !== b.type) return 0;
  if (a.type === "table" && columnsOf(a) !== columnsOf(b)) return 0;
  const [old, now] = [wordsOf(a), wordsOf(b)];
  if (old.length === 0 && now.length === 0) return a.type === "image" ? 0 : 1;
  return likeness(diffLists(old, now));
};
export const columnsOf = (table: Node) => table.content?.[0]?.content?.length ?? 0;

/** A block in both versions, or with one side missing when it came or went. */
export type Pair = [before: Node | undefined, after: Node | undefined];

function pairUp(removed: Node[], added: Node[]): Pair[] {
  const all = [
    ...removed.map((node): Pair => [node, undefined]),
    ...added.map((node): Pair => [undefined, node]),
  ];
  if (!removed.length || !added.length || removed.length * added.length > MOST_PAIRS)
    return all;
  const score = removed.map((a) =>
    added.map((b) => {
      const value = alike(a, b);
      return value >= ALIKE ? value : 0;
    }),
  );
  const best = Array.from({ length: removed.length + 1 }, () =>
    new Array<number>(added.length + 1).fill(0),
  );
  for (let i = removed.length - 1; i >= 0; i--)
    for (let j = added.length - 1; j >= 0; j--) {
      const pair = score[i]![j]!;
      best[i]![j] = Math.max(
        best[i + 1]![j]!,
        best[i]![j + 1]!,
        pair > 0 ? pair + best[i + 1]![j + 1]! : 0,
      );
    }
  const out: Pair[] = [];
  let i = 0;
  let j = 0;
  while (i < removed.length || j < added.length) {
    const pair = score[i]?.[j] ?? 0;
    if (pair > 0 && best[i]![j] === pair + best[i + 1]![j + 1]!)
      out.push([removed[i++]!, added[j++]!]);
    else if (
      i < removed.length &&
      (j >= added.length || best[i]![j] === best[i + 1]![j]!)
    )
      out.push([removed[i++]!, undefined]);
    else out.push([undefined, added[j++]!]);
  }
  return out;
}

/** The blocks of two versions side by side, in order. */
export function matchUp(before: Node[], after: Node[]): Pair[] {
  const out: Pair[] = [];
  let removed: Node[] = [];
  let added: Node[] = [];
  let i = 0;
  let j = 0;
  const settle = () => {
    out.push(...pairUp(removed, added));
    removed = [];
    added = [];
  };
  for (const { kind } of diffLists(before.map(keyOf), after.map(keyOf))) {
    if (kind === "removed") removed.push(before[i++]!);
    else if (kind === "added") added.push(after[j++]!);
    else {
      settle();
      out.push([before[i++]!, after[j++]!]);
    }
  }
  settle();
  return out;
}

const align = (before: Node[], after: Node[]): Node[] =>
  matchUp(before, after).map(([old, now]) => {
    if (!old) return tag(now!, "added");
    if (!now) return tag(old, "removed");
    return keyOf(old) === keyOf(now) ? now : mergeNode(old, now);
  });

function mergeText(before: Node[], after: Node[]): Node[] {
  const pieces = new Map<string, Node>();
  const cut = (nodes: Node[]) =>
    nodes.flatMap((node) => {
      const parts = isText(node)
        ? wordsIn(node.text ?? "").map((text) => ({ ...node, text }))
        : [node];
      return parts.map((part) => {
        const key = keyOf(part);
        pieces.set(key, part);
        return key;
      });
    });
  const changes = diffLists(cut(before), cut(after));
  const out: Node[] = [];
  const gathered = gather(
    changes.map(({ kind, item }) => ({ kind, node: pieces.get(item)! })),
  );
  for (const { kind, node } of gathered) {
    const change = kind === "same" ? undefined : kind;
    const last = out.at(-1);
    const isSameLook =
      last &&
      isText(last) &&
      isText(node) &&
      last.change === change &&
      keyOf({ ...last, text: "" }) === keyOf({ ...node, text: "" });
    if (isSameLook) last.text = `${last.text}${node.text}`;
    else out.push({ ...node, change });
  }
  return out;
}

interface Piece {
  kind: ChangeKind;
  node: Node;
}

const isGap = ({ kind, node }: Piece) =>
  kind === "same" && isText(node) && !node.text?.trim();

/** A space on both sides that only looks different, such as a bold one, isn't a change. */
function sameSpace(removed: Piece[], added: Piece[]) {
  const isSame = (a?: Piece, b?: Piece) =>
    a && b && !a.node.text?.trim() && isText(a.node) && a.node.text === b.node.text;
  const ends: [Piece | undefined, Piece | undefined][] = [
    [removed[0], added[0]],
    [removed.at(-1), added.at(-1)],
  ];
  const at = ends.findIndex(([a, b]) => isSame(a, b));
  const [before, after] = ends[at] ?? [];
  return before && after ? { before, after, isFirst: at === 0 } : undefined;
}

function gather(pieces: Piece[]): Piece[] {
  const out: Piece[] = [];
  let i = 0;
  while (i < pieces.length) {
    if (pieces[i]!.kind === "same") {
      out.push(pieces[i++]!);
      continue;
    }
    const removed: Piece[] = [];
    const added: Piece[] = [];
    while (i < pieces.length) {
      const piece = pieces[i]!;
      const next = pieces[i + 1];
      if (piece.kind === "removed") removed.push(piece);
      else if (piece.kind === "added") added.push(piece);
      else if (isGap(piece) && next && next.kind !== "same") {
        removed.push({ kind: "removed", node: piece.node });
        added.push({ kind: "added", node: piece.node });
      } else break;
      i++;
    }
    const hasWords = (list: Piece[]) =>
      list.some(({ node }) => !isText(node) || node.text?.trim());
    const isJustSpace = !hasWords(removed) || !hasWords(added);
    const space = isJustSpace ? sameSpace(removed, added) : undefined;
    const isKept = (piece: Piece) => piece !== space?.before && piece !== space?.after;
    if (space?.isFirst) out.push({ kind: "same", node: space.after.node });
    out.push(...removed.filter(isKept), ...added.filter(isKept));
    if (space && !space.isFirst) out.push({ kind: "same", node: space.after.node });
  }
  return out;
}

function mergeNode(before: Node, after: Node): Node {
  const { content: _, ...own } = after;
  const isSameItself =
    keyOf({ ...before, content: [] }) === keyOf({ ...after, content: [] });
  const old = before.content ?? [];
  const now = after.content ?? [];
  const content = holdsText(after)
    ? mergeText(old, now)
    : after.type === "tableRow"
      ? now.map((cell, i) => (old[i] ? mergeNode(old[i], cell) : cell))
      : after.type === "toggle" && old[0] && now[0]
        ? [mergeNode(old[0], now[0]), ...align(old.slice(1), now.slice(1))]
        : align(old, now);
  return {
    ...own,
    ...(after.type === "toggle" && { attrs: { ...after.attrs, isOpen: true } }),
    ...((before.content ?? after.content) && { content }),
    ...(!isSameItself && { change: "changed" as const }),
  };
}

const sizeOf = (node: Node): number =>
  isText(node)
    ? (node.text?.length ?? 0)
    : LEAVES.has(node.type ?? "")
      ? 1
      : 2 + (node.content ?? []).reduce((sum, child) => sum + sizeOf(child), 0);
const LEAVES = new Set(["hardBreak", "image", "horizontalRule"]);

function changesIn(nodes: Node[], start: number): PageChange[] {
  let at = start;
  return nodes.flatMap((node) => {
    const from = at;
    at += sizeOf(node);
    const own: PageChange[] = node.change
      ? [
          {
            from,
            to: at,
            kind: node.change,
            isInline: isText(node) || node.type === "hardBreak",
          },
        ]
      : [];
    return [...own, ...changesIn(node.content ?? [], from + 1)];
  });
}

const hasChange = (node: Node): boolean =>
  node.change !== undefined || (node.content ?? []).some(hasChange);

const clean = ({ change: _, ...node }: Node): EditorValue => ({
  ...node,
  ...(node.content && { content: node.content.map(clean) }),
});

let schema: ReturnType<typeof getSchema> | undefined;
const pageSchema = () => (schema ??= getSchema(contentExtensions));

/** Whether a block may hold the blocks it has. One the editor doesn't know may hold anything. */
export function canHold({ type, content = [] }: Node): boolean {
  const { nodes } = pageSchema();
  let match = nodes[type ?? ""]?.contentMatch;
  if (!match || content.some((child) => !nodes[child.type ?? ""])) return true;
  for (const child of content) {
    const next = match.matchType(nodes[child.type!]!);
    if (!next) return false;
    match = next;
  }
  return match.validEnd;
}
const isEmptyLine = (node: Node | undefined) =>
  node?.type === "paragraph" && !node.content?.length;

/** The blocks of a page, with every setting filled in and without empty lines at the end. */
export function blocksOf(value: EditorValue | null | undefined): Node[] {
  if (!value?.content) return [];
  let blocks = value.content;
  try {
    blocks = (pageSchema().nodeFromJSON(value).toJSON() as EditorValue).content ?? [];
  } catch {
    blocks = value.content;
  }
  let end = blocks.length;
  while (isEmptyLine(blocks[end - 1])) end--;
  return blocks.slice(0, end);
}

/** Part of a page that is the same in both versions, or that isn't. */
export interface PagePart {
  isChanged: boolean;
  value: EditorValue;
  changes: PageChange[];
  /** How many blocks it has */
  count: number;
}

/** Both versions of a page as one, cut where changes start and end. */
export function mergePages(
  before: EditorValue | null | undefined,
  after: EditorValue | null | undefined,
): PagePart[] {
  const parts: Node[][] = [];
  const blocks = align(blocksOf(before), blocksOf(after));
  blocks.forEach((block, i) => {
    if (i > 0 && hasChange(blocks[i - 1]!) === hasChange(block))
      parts.at(-1)!.push(block);
    else parts.push([block]);
  });
  return parts.map((content) => ({
    isChanged: hasChange(content[0]!),
    value: { type: "doc", content: content.map(clean) },
    changes: changesIn(content, 0),
    count: content.length,
  }));
}

/** Whether two versions of a page say something different. */
export const hasPageChanges = (
  before: EditorValue | null | undefined,
  after: EditorValue | null | undefined,
): boolean => mergePages(before, after).some(({ isChanged }) => isChanged);
