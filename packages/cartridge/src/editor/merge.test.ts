import { getSchema } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import { contentExtensions, type EditorValue, fromMarkdown } from "./document";
import { hasPageChanges, mergePages } from "./merge";

const schema = getSchema(contentExtensions);

const merge = (before: string, after: string) =>
  mergePages(fromMarkdown(before), fromMarkdown(after));

function marksOf(before: string, after: string) {
  return merge(before, after).flatMap(({ value, changes }) => {
    const doc = schema.nodeFromJSON(value);
    return changes.map(
      ({ from, to, kind }) => `${kind}:${doc.textBetween(from, to, "|")}`,
    );
  });
}

function random(seed: number) {
  let now = seed;
  return (below: number) => {
    now = (now * 1103515245 + 12345) % 2147483648;
    return now % below;
  };
}

const textOf = (value: EditorValue) =>
  schema
    .nodeFromJSON(value)
    .textBetween(0, schema.nodeFromJSON(value).content.size, "", "");

function side(parts: ReturnType<typeof mergePages>, hidden: "added" | "removed") {
  return parts
    .map(({ value, changes }) => {
      const doc = schema.nodeFromJSON(value);
      doc.check();
      const gone = changes.filter(({ kind }) => kind === hidden);
      let text = "";
      doc.descendants((node, at) => {
        if (!node.isText) return;
        [...node.text!].forEach((letter, i) => {
          if (!gone.some(({ from, to }) => at + i >= from && at + i < to)) text += letter;
        });
      });
      return text;
    })
    .join("");
}

describe("mergePages", () => {
  it("marks the words that changed in a sentence", () => {
    expect(marksOf("Leave on Friday at noon.", "Leave on Saturday at noon.")).toEqual([
      "removed:Friday",
      "added:Saturday",
    ]);
  });
  it("marks whole blocks that came or went", () => {
    expect(marksOf("# Trip\n\nOne.", "# Trip\n\nOne.\n\n> Two")).toEqual(["added:Two"]);
    expect(marksOf("One.\n\n---\n\nTwo.", "One.\n\nTwo.")).toEqual(["removed:"]);
  });
  it("shows a block whose look changed, not its words", () => {
    expect(marksOf("- [ ] Pack\n- [ ] Book", "- [x] Pack\n- [ ] Book")).toEqual([
      "changed:Pack",
    ]);
    expect(marksOf("## Trip", "### Trip")).toEqual(["changed:Trip"]);
    expect(marksOf("A bold word", "A **bold** word")).toEqual([
      "removed:bold",
      "added:bold",
    ]);
  });
  it("finds the changed cell of a table, and replaces a table with other columns", () => {
    const table = (cell: string) => `| Day | Plan |\n| --- | --- |\n| Mon | ${cell} |`;
    expect(marksOf(table("Beach"), table("Museum"))).toEqual([
      "removed:Beach",
      "added:Museum",
    ]);
    const wide = "| Day | Plan | Cost |\n| --- | --- | --- |\n| Mon | Beach | 5 |";
    expect(marksOf(table("Beach"), wide).map((m) => m.split(":")[0])).toEqual([
      "removed",
      "added",
    ]);
  });
  it("opens a toggle with a change in it, and ignores opening one", () => {
    const toggle = (words: string, isOpen: boolean): EditorValue => ({
      type: "doc",
      content: [
        {
          type: "toggle",
          attrs: { isOpen },
          content: [
            { type: "toggleTitle", content: [{ type: "text", text: "More" }] },
            { type: "paragraph", content: [{ type: "text", text: words }] },
          ],
        },
      ],
    });
    expect(hasPageChanges(toggle("a", true), toggle("a", false))).toBe(false);
    const [part] = mergePages(toggle("one day", false), toggle("two day", false));
    expect(part!.value.content![0]!.attrs).toEqual({ isOpen: true });
  });
  it("changes the title of a toggle in place", () => {
    const toggle = (title: string) =>
      `<details>\n<summary>${title}</summary>\n\nIn it\n\n</details>`;
    const [part] = merge(toggle("Packing"), toggle("Luggage"));
    schema.nodeFromJSON(part!.value).check();
    expect(marksOf(toggle("Packing"), toggle("Luggage"))).toEqual([
      "removed:Packing",
      "added:Luggage",
    ]);
  });
  it("keeps the space beside words that came with another look", () => {
    const page = (text: string, bold: string): EditorValue => ({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text },
            { type: "text", text: bold, marks: [{ type: "bold" }] },
          ],
        },
      ],
    });
    const parts = mergePages(page("One two ", "three"), page("One two", " new three"));
    expect(side(parts, "added")).toBe("One two three");
    expect(side(parts, "removed")).toBe("One two new three");
  });
  it("never cuts a letter or an emoji in two", () => {
    expect(marksOf("हिन्दी 👨‍👩‍👧 🇫🇷", "हिन्दू 👨‍👩‍👦 🇫🇮")).toEqual([
      "removed:हिन्दी 👨‍👩‍👧 🇫🇷",
      "added:हिन्दू 👨‍👩‍👦 🇫🇮",
    ]);
    expect(marksOf("a 👍 b", "a 👍🏽 b")).toEqual(["removed:👍", "added:👍🏽"]);
  });
  it("ignores settings left out because they are the usual ones, and empty last lines", () => {
    const table = (attrs?: Record<string, unknown>): EditorValue => ({
      type: "doc",
      content: [
        {
          type: "table",
          content: [
            {
              type: "tableRow",
              content: [{ type: "tableCell", attrs, content: [{ type: "paragraph" }] }],
            },
          ],
        },
        ...(attrs ? [{ type: "paragraph" }] : []),
      ],
    });
    const full = table({ colspan: 1, rowspan: 1, colwidth: null });
    expect(hasPageChanges(table(), full)).toBe(false);
  });
  it("still compares a page with a block it doesn't know", () => {
    const page = (text: string): EditorValue => ({
      type: "doc",
      content: [
        { type: "poll" },
        { type: "paragraph", content: [{ type: "text", text }] },
      ],
    });
    expect(hasPageChanges(page("a"), page("a"))).toBe(false);
    expect(hasPageChanges(page("a"), page("b"))).toBe(true);
  });
  it("handles empty pages", () => {
    expect(mergePages(null, undefined)).toEqual([]);
    expect(hasPageChanges(null, fromMarkdown("Hi"))).toBe(true);
  });
  it("cuts the page where changes start and end", () => {
    const page = (last: string) => `One\n\nTwo\n\nThree\n\nFour\n\n${last}`;
    expect(
      merge(page("Buy milk now"), page("Buy milk later")).map(({ isChanged, count }) => [
        isChanged,
        count,
      ]),
    ).toEqual([
      [false, 4],
      [true, 1],
    ]);
  });
  it("always holds both versions whole, in a page the editor can open", () => {
    const pick = random(3);
    const words = () =>
      Array.from(
        { length: 1 + pick(6) },
        () => ["sun", "**sea**", "map", "*bus*", "`x`", "[a](/b)"][pick(6)],
      ).join(" ");
    const make = [
      () => `# ${words()}`,
      () => words(),
      () => `- [${pick(2) ? "x" : " "}] ${words()}\n- [ ] ${words()}\n  - [ ] ${words()}`,
      () => `- ${words()}\n- ${words()}`,
      () => `1. ${words()}\n2. ${words()}`,
      () => `> ${words()}`,
      () => `> [!NOTE]\n> ${words()}`,
      () => `| a | b |\n| --- | --- |\n| ${words()} | ${words()} |`,
      () => `\`\`\`\n${words()}\n\`\`\``,
      () => "---",
    ];
    for (let round = 0; round < 300; round++) {
      const blocks = Array.from({ length: pick(7) }, () => make[pick(make.length)]!());
      const next = blocks.flatMap(
        (block) =>
          [[block], [], [make[pick(make.length)]!()], [block, words()]][pick(4)]!,
      );
      const [before, after] = [blocks, next].map((b) => fromMarkdown(b.join("\n\n")));
      const parts = mergePages(before, after);
      expect(side(parts, "added")).toBe(textOf(before!));
      expect(side(parts, "removed")).toBe(textOf(after!));
    }
  });
});
