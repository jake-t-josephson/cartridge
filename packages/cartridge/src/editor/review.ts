import type { EditorValue } from "./document";
import { blocksOf, columnsOf, holdsText, keyOf, matchUp, type Node } from "./merge";
import { canHold } from "./schema";

/** One change to a page that can be used or left out. */
export interface SuggestedChange {
  id: number;
  /** The part of the page it changes, as it is now. Without blocks when something is added. */
  before: EditorValue;
  /** That part with the change in it. Without blocks when something is removed. */
  after: EditorValue;
  /** The heading it falls under */
  section?: string;
  /** Whether the page itself changed there too, so using it undoes that */
  isConflict: boolean;
}

/** What someone suggests for a page, compared with the page as it is now. */
export interface PageReview {
  /** What would change, in order. Empty when the page already says it. */
  changes: SuggestedChange[];
  /** The page with these changes in it, or all of them */
  apply: (ids?: Iterable<number>) => EditorValue;
}

type Part = { ours: Node[]; theirs: Node[]; isConflict: boolean; isPair: boolean };

const isSame = (a: Node | undefined, b: Node | undefined) =>
  a && b ? keyOf(a) === keyOf(b) : a === b;
const areSame = (a: Node[], b: Node[]) =>
  a.length === b.length && a.every((node, i) => isSame(node, b[i]));

const canMix = (a: Node, b: Node, c: Node) =>
  a.type === b.type &&
  a.type === c.type &&
  !holdsText(a) &&
  !!a.content &&
  !!b.content &&
  !!c.content &&
  (a.type !== "table" ||
    (columnsOf(a) === columnsOf(b) && columnsOf(a) === columnsOf(c)));

function mix(base: Node, theirs: Node, ours: Node): { node: Node; isConflict: boolean } {
  const own = (node: Node) => keyOf({ ...node, content: [] });
  const isTheirLook = own(base) !== own(theirs);
  const { content: _, ...look } = isTheirLook ? theirs : ours;
  const isLookConflict =
    isTheirLook && own(base) !== own(ours) && own(theirs) !== own(ours);
  const parts =
    base.type === "tableRow"
      ? base.content!.map((cell, i) =>
          partOf(cell, theirs.content![i], ours.content![i] ?? cell),
        )
      : base.type === "toggle"
        ? [
            partOf(base.content![0]!, theirs.content![0], ours.content![0]),
            ...partsOf(
              base.content!.slice(1),
              theirs.content!.slice(1),
              ours.content!.slice(1),
            ),
          ]
        : partsOf(base.content!, theirs.content!, ours.content!);
  return {
    node: { ...look, content: parts.flatMap((part) => part.theirs) },
    isConflict: isLookConflict || parts.some(({ isConflict }) => isConflict),
  };
}

function partOf(base: Node, theirs: Node | undefined, ours: Node | undefined): Part {
  const now = ours ? [ours] : [];
  const part = (next: Node[], isConflict: boolean): Part => ({
    ours: now,
    theirs: next,
    isConflict,
    isPair: !!theirs && !!ours,
  });
  if (isSame(base, theirs) || isSame(theirs, ours)) return part(now, false);
  if (!theirs) return part([], !isSame(base, ours));
  if (isSame(base, ours)) return part([theirs], false);
  if (!ours || !canMix(base, theirs, ours)) return part([theirs], true);
  const { node, isConflict } = mix(base, theirs, ours);
  if (canHold(node)) return part([node], isConflict);
  return node.content?.length ? part([theirs], true) : part([], isConflict);
}

function partsOf(base: Node[], theirs: Node[], ours: Node[]): Part[] {
  const now = new Map<Node, Node | undefined>();
  const ownAfter = new Map<Node | undefined, Node[]>();
  let last: Node | undefined;
  for (const [old, node] of matchUp(base, ours)) {
    if (old) {
      now.set(old, node);
      last = old;
    } else ownAfter.set(last, [...(ownAfter.get(last) ?? []), node!]);
  }
  const out: Part[] = [];
  let own = ownAfter.get(undefined) ?? [];
  let added: Node[] = [];
  let isGone = false;
  const settle = () => {
    const isAlreadyThere = added.length > 0 && areSame(own, added);
    if (own.length)
      out.push({ ours: own, theirs: own, isConflict: false, isPair: false });
    if (added.length && !isAlreadyThere)
      out.push({
        ours: [],
        theirs: added,
        isConflict: isGone && own.length > 0,
        isPair: false,
      });
    own = [];
    added = [];
  };
  for (const [old, next] of matchUp(base, theirs)) {
    if (!old) {
      added.push(next!);
      continue;
    }
    settle();
    out.push(partOf(old, next, now.get(old)));
    isGone = !next && !now.get(old);
    own = ownAfter.get(old) ?? [];
  }
  settle();
  return out;
}

const textIn = (node: Node): string =>
  node.text ?? (node.content ?? []).map(textIn).join("");
const page = (content: Node[]): EditorValue => ({ type: "doc", content });

/**
 * Splits a suggestion for a page into changes that can each be used or left out. The suggestion
 * was written against `before`. What changed on the page since then stays, and the parts that
 * changed on both sides are marked.
 */
export function reviewChanges(
  now: EditorValue | null | undefined,
  before: EditorValue | null | undefined,
  after: EditorValue | null | undefined,
): PageReview {
  const groups: (Part & { id?: number; section?: string })[] = [];
  let section: string | undefined;
  let count = 0;
  for (const part of partsOf(blocksOf(before), blocksOf(after), blocksOf(now))) {
    const last = groups.at(-1);
    if (areSame(part.ours, part.theirs)) groups.push(part);
    else if (last?.id !== undefined && !last.isPair && !part.isPair) {
      last.ours.push(...part.ours);
      last.theirs.push(...part.theirs);
      last.isConflict ||= part.isConflict;
    } else
      groups.push({
        ...part,
        ours: [...part.ours],
        theirs: [...part.theirs],
        id: count++,
        section,
      });
    const title = part.ours.filter(({ type }) => type === "heading").at(-1);
    if (title) section = textIn(title) || undefined;
  }
  return {
    changes: groups.flatMap(({ id, ours, theirs, section, isConflict }) =>
      id === undefined
        ? []
        : [{ id, before: page(ours), after: page(theirs), section, isConflict }],
    ),
    apply: (ids) => {
      const used = ids && new Set(ids);
      const content = groups.flatMap(({ id, ours, theirs }) =>
        id !== undefined && (!used || used.has(id)) ? theirs : ours,
      );
      return page(content.length ? content : [{ type: "paragraph" }]);
    },
  };
}
