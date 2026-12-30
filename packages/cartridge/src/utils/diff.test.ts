import { describe, expect, it } from "vitest";
import { diffLists, likeness, wordsIn } from "./diff";
import { diffLines, readPatch } from "./diff-lines";
import { highlight, languageOf } from "./highlight";

function random(seed: number) {
  let now = seed;
  return (below: number) => {
    now = (now * 1103515245 + 12345) % 2147483648;
    return now % below;
  };
}

describe("diffLists", () => {
  it("always leads from the old list to the new one, in the fewest steps", () => {
    const pick = random(7);
    const shortest = (a: string[], b: string[]) => {
      const rows = Array.from({ length: a.length + 1 }, () =>
        new Array<number>(b.length + 1).fill(0),
      );
      for (let i = a.length - 1; i >= 0; i--)
        for (let j = b.length - 1; j >= 0; j--)
          rows[i]![j] =
            a[i] === b[j]
              ? rows[i + 1]![j + 1]! + 1
              : Math.max(rows[i + 1]![j]!, rows[i]![j + 1]!);
      return a.length + b.length - 2 * rows[0]![0]!;
    };
    for (let round = 0; round < 500; round++) {
      const list = () => Array.from({ length: pick(12) }, () => "abcd"[pick(4)]!);
      const [before, after] = [list(), list()];
      const changes = diffLists(before, after);
      const of = (kind: string) =>
        changes.filter((c) => c.kind !== kind).map(({ item }) => item);
      expect(of("added")).toEqual(before);
      expect(of("removed")).toEqual(after);
      expect(changes.filter(({ kind }) => kind !== "same").length).toBe(
        shortest(before, after),
      );
    }
  });
  it("gives up on a shorter answer when nearly everything is new", () => {
    const list = (word: string) => Array.from({ length: 4000 }, (_, i) => word + i);
    expect(diffLists(list("a"), list("b"))).toHaveLength(8000);
  });
  it("says how much two texts share", () => {
    const of = (a: string, b: string) => likeness(diffLists(wordsIn(a), wordsIn(b)));
    expect(of("same words", "same words")).toBe(1);
    expect(of("one", "two")).toBe(0);
    expect(of("Leave on Friday", "Leave on Saturday")).toBe(0.5);
  });
});

describe("diffLines", () => {
  it("numbers lines on both sides and marks the words that changed", () => {
    expect(diffLines("a\nconst hi = 1;\nz\n", "a\nconst hi = 2;\nnew\nz\n")).toEqual([
      { kind: "same", text: "a", before: 1, after: 1 },
      {
        kind: "removed",
        text: "const hi = 1;",
        before: 2,
        after: undefined,
        spans: [[11, 12]],
      },
      {
        kind: "added",
        text: "const hi = 2;",
        before: undefined,
        after: 2,
        spans: [[11, 12]],
      },
      { kind: "added", text: "new", before: undefined, after: 3 },
      { kind: "same", text: "z", before: 3, after: 4 },
    ]);
  });
  it("handles new and empty files, and Windows line endings", () => {
    expect(diffLines("", "a\nb").map(({ kind }) => kind)).toEqual(["added", "added"]);
    expect(diffLines("", "")).toEqual([]);
    expect(diffLines("a\r\nb", "a\nb").every(({ kind }) => kind === "same")).toBe(true);
  });
});

describe("readPatch", () => {
  it("reads each part, also lines that look like headers", () => {
    const parts = readPatch(
      [
        "diff --git a/x b/x",
        "--- a/x",
        "+++ b/x",
        "@@ -1,2 +1,2 @@ function x",
        " keep",
        "--- old",
        "+++ new",
        "@@ -10 +10 @@",
        "-ten",
        "+TEN",
        "\\ No newline at end of file",
      ].join("\n"),
    );
    expect(parts.map((lines) => lines.map(({ kind, text }) => [kind, text]))).toEqual([
      [
        ["same", "keep"],
        ["removed", "-- old"],
        ["added", "++ new"],
      ],
      [
        ["removed", "ten"],
        ["added", "TEN"],
      ],
    ]);
    expect(parts[1]![0]).toMatchObject({ before: 10 });
  });
});

describe("highlight", () => {
  const kinds = (code: string, language: string) =>
    highlight(code, language)
      .flat()
      .filter(({ kind }) => kind)
      .map(({ kind, text }) => `${kind}:${text}`);
  it("keeps every letter, in every language", () => {
    const code = '/* a\nb */ const x = `one\ntwo` // é\n# c\n<a href="x">\'';
    for (const language of [
      "tsx",
      "json",
      "css",
      "sql",
      "py",
      "bash",
      "yml",
      "html",
      "?",
      "constructor",
    ])
      expect(
        highlight(code, language)
          .map((line) => line.map(({ text }) => text).join(""))
          .join("\n"),
      ).toBe(code);
  });
  it("knows the parts of common languages", () => {
    expect(kinds('const a = <Text size="sm" />; // hi', "tsx")).toEqual([
      "keyword:const",
      "tag:<Text",
      'string:"sm"',
      "tag:/>",
      "comment:// hi",
    ]);
    expect(kinds("useState<string>(1)", "ts")).toEqual(["keyword:string", "number:1"]);
    expect(kinds('{"a": "b", "c": 1}', "json")).toEqual([
      'prop:"a"',
      'string:"b"',
      'prop:"c"',
      "number:1",
    ]);
    expect(kinds("SELECT 1 -- one", "sql")).toEqual([
      "keyword:SELECT",
      "number:1",
      "comment:-- one",
    ]);
    expect(kinds("`a\nb` 1", "ts")).toEqual(["string:`a", "string:b`", "number:1"]);
    expect(kinds("/* a\nb */", "css")).toEqual(["comment:/* a", "comment:b */"]);
  });
  it("reads the language from a file's name", () => {
    expect([languageOf("src/a.test.TSX"), languageOf("Makefile")]).toEqual([
      "tsx",
      undefined,
    ]);
  });
});
