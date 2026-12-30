import { type ChangeKind, diffLists, likeness, wordsIn } from "./diff";

/** Part of a line, from one letter up to another. */
export type Span = [from: number, to: number];

export interface DiffLine {
  kind: ChangeKind;
  text: string;
  /** Its number in the old text */
  before?: number;
  /** Its number in the new text */
  after?: number;
  /** The parts that differ from the line it replaces */
  spans?: Span[];
}

const ALIKE = 0.4;

const linesOf = (text: string) => {
  if (text === "") return [];
  const lines = text.replaceAll("\r\n", "\n").split("\n");
  return lines.at(-1) === "" ? lines.slice(0, -1) : lines;
};

function compare(removed: DiffLine, added: DiffLine) {
  const changes = diffLists(wordsIn(removed.text), wordsIn(added.text));
  if (likeness(changes) < ALIKE) return;
  const spans = (kind: ChangeKind) => {
    const out: Span[] = [];
    let at = 0;
    for (const change of changes) {
      if (change.kind !== "same" && change.kind !== kind) continue;
      const end = at + change.item.length;
      const last = out.at(-1);
      if (change.kind === kind) {
        if (last?.[1] === at) last[1] = end;
        else out.push([at, end]);
      }
      at = end;
    }
    return out;
  };
  removed.spans = spans("removed");
  added.spans = spans("added");
}

function markWords(lines: DiffLine[]) {
  let start = 0;
  while (start < lines.length) {
    let end = start;
    while (end < lines.length && lines[end]!.kind !== "same") end++;
    const run = lines.slice(start, end);
    const removed = run.filter(({ kind }) => kind === "removed");
    const added = run.filter(({ kind }) => kind === "added");
    removed.forEach((line, i) => added[i] && compare(line, added[i]));
    start = end + 1;
  }
  return lines;
}

/** Every line of both texts, and whether it was added, removed or kept. */
export function diffLines(before: string, after: string): DiffLine[] {
  let old = 0;
  let now = 0;
  return markWords(
    diffLists(linesOf(before), linesOf(after)).map(({ kind, item }) => ({
      kind,
      text: item,
      before: kind === "added" ? undefined : ++old,
      after: kind === "removed" ? undefined : ++now,
    })),
  );
}

const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

/** The parts of one file's patch, as Git and GitHub write it. */
export function readPatch(patch: string): DiffLine[][] {
  const parts: DiffLine[][] = [];
  let old = 0;
  let now = 0;
  let oldLeft = 0;
  let nowLeft = 0;
  for (const line of patch.replaceAll("\r\n", "\n").split("\n")) {
    const hunk = HUNK.exec(line);
    if (hunk && oldLeft <= 0 && nowLeft <= 0) {
      old = Number(hunk[1]);
      now = Number(hunk[3]);
      oldLeft = Number(hunk[2] ?? 1);
      nowLeft = Number(hunk[4] ?? 1);
      parts.push([]);
      continue;
    }
    const part = parts.at(-1);
    if (!part || (oldLeft <= 0 && nowLeft <= 0) || line.startsWith("\\")) continue;
    const text = line.slice(1);
    if (line.startsWith("-")) {
      part.push({ kind: "removed", text, before: old++ });
      oldLeft--;
    } else if (line.startsWith("+")) {
      part.push({ kind: "added", text, after: now++ });
      nowLeft--;
    } else {
      part.push({ kind: "same", text, before: old++, after: now++ });
      oldLeft--;
      nowLeft--;
    }
  }
  return parts.map(markWords);
}
