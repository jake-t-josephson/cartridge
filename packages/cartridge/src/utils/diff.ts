export type ChangeKind = "same" | "added" | "removed";

export interface Change<T> {
  kind: ChangeKind;
  /** From `after`, unless it was removed */
  item: T;
}

const MOST_CHANGES = 3000;

function middle<T>(before: T[], after: T[]): Change<T>[] {
  const everything = [
    ...before.map((item): Change<T> => ({ kind: "removed", item })),
    ...after.map((item): Change<T> => ({ kind: "added", item })),
  ];
  if (before.length === 0 || after.length === 0) return everything;
  const most = Math.min(before.length + after.length, MOST_CHANGES);
  const offset = most + 1;
  const reach = new Int32Array(2 * most + 3);
  const trail: Int32Array[] = [];
  for (let steps = 0; steps <= most; steps++) {
    trail.push(reach.slice(offset - steps - 1, offset + steps + 2));
    for (let k = -steps; k <= steps; k += 2) {
      const goesDown =
        k === -steps || (k !== steps && reach[offset + k - 1]! < reach[offset + k + 1]!);
      let x = goesDown ? reach[offset + k + 1]! : reach[offset + k - 1]! + 1;
      while (x < before.length && x - k < after.length && before[x] === after[x - k]) x++;
      reach[offset + k] = x;
      if (x >= before.length && x - k >= after.length)
        return walkBack(before, after, trail);
    }
  }
  return everything;
}

function walkBack<T>(before: T[], after: T[], trail: Int32Array[]): Change<T>[] {
  const out: Change<T>[] = [];
  let x = before.length;
  let y = after.length;
  for (let steps = trail.length - 1; steps >= 0; steps--) {
    const reach = trail[steps]!;
    const at = (k: number) => reach[k + steps + 1]!;
    const k = x - y;
    const goesDown = k === -steps || (k !== steps && at(k - 1) < at(k + 1));
    const fromK = goesDown ? k + 1 : k - 1;
    const fromX = steps === 0 ? 0 : at(fromK);
    const fromY = steps === 0 ? 0 : fromX - fromK;
    while (x > fromX && y > fromY) {
      out.push({ kind: "same", item: after[--y]! });
      x--;
    }
    if (steps === 0) break;
    if (goesDown) out.push({ kind: "added", item: after[--y]! });
    else out.push({ kind: "removed", item: before[--x]! });
  }
  return out.reverse();
}

/** What to take away and add to get from one list to the other, in order. */
export function diffLists<T extends string | number>(
  before: T[],
  after: T[],
): Change<T>[] {
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start])
    start++;
  let end = 0;
  while (
    end < before.length - start &&
    end < after.length - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  )
    end++;
  const same = (item: T): Change<T> => ({ kind: "same", item });
  return [
    ...after.slice(0, start).map(same),
    ...middle(
      before.slice(start, before.length - end),
      after.slice(start, after.length - end),
    ),
    ...after.slice(after.length - end).map(same),
  ];
}

const EMOJI = String.raw`\p{Extended_Pictographic}[\p{M}\p{Emoji_Modifier}]*`;
const PIECES = new RegExp(
  String.raw`[\p{L}\p{M}\p{N}_]+|\s+|\p{Regional_Indicator}{2}|${EMOJI}(?:\u200d${EMOJI})*|[^\s]\p{M}*`,
  "gu",
);

/** Words, the spaces between them, emoji and punctuation, each on its own. */
export const wordsIn = (text: string): string[] => text.match(PIECES) ?? [];

/** How much two texts share, from 0 to 1, counted in letters. */
export function likeness(changes: Change<string>[]): number {
  let shared = 0;
  let all = 0;
  for (const { kind, item } of changes) {
    const size = item.trim().length;
    all += kind === "same" ? 2 * size : size;
    if (kind === "same") shared += 2 * size;
  }
  return all === 0 ? 1 : shared / all;
}
