import { getSchema } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import { contentExtensions, fromMarkdown, toMarkdown } from "./document";
import { hasPageChanges } from "./merge";
import { reviewChanges } from "./review";

const schema = getSchema(contentExtensions);
const review = (now: string, before: string, after: string) =>
  reviewChanges(fromMarkdown(now), fromMarkdown(before), fromMarkdown(after));
const all = (now: string, before: string, after: string) =>
  toMarkdown(review(now, before, after).apply()).trim();
const words = (value: Parameters<typeof toMarkdown>[0]) => toMarkdown(value).trim();

const PAGE = "# Trip\n\nLeave on Friday.\n\n## Packing\n\nBring a tent.\n\nBring a map.";

describe("reviewChanges", () => {
  it("splits a suggestion into changes, each under its heading", () => {
    const { changes, apply } = review(
      PAGE,
      PAGE,
      PAGE.replace("Friday", "Saturday").replace("a map.", "a paper map.\n\n> Water!"),
    );
    expect(changes.map(({ section, after }) => [section, words(after)])).toEqual([
      ["Trip", "Leave on Saturday."],
      ["Packing", "Bring a paper map."],
      ["Packing", "> Water!"],
    ]);
    expect(words(apply([]))).toBe(PAGE);
    expect(words(apply([1]))).toBe(PAGE.replace("a map", "a paper map"));
  });
  it("keeps what you wrote since", () => {
    expect(
      all(
        PAGE.replace("a tent.", "two tents.\n\nBring shoes."),
        PAGE,
        PAGE.replace("Friday", "Saturday"),
      ),
    ).toBe(
      PAGE.replace("a tent.", "two tents.\n\nBring shoes.").replace("Friday", "Saturday"),
    );
  });
  it("mixes both inside one list or table", () => {
    const list = "- [ ] Tent\n- [ ] Stove";
    const { changes, apply } = review(
      "- [x] Tent\n- [ ] Stove",
      list,
      `${list}\n- [ ] Map`,
    );
    expect(changes.map(({ isConflict }) => isConflict)).toEqual([false]);
    expect(words(apply())).toBe("- [x] Tent\n- [ ] Stove\n- [ ] Map");
    const table = (a: string, b: string) =>
      `| Day | Plan |\n| --- | --- |\n| ${a} | ${b} |`;
    const mixed = review(
      table("Tue", "Beach"),
      table("Mon", "Beach"),
      table("Mon", "Museum"),
    );
    expect(mixed.changes[0]!.isConflict).toBe(false);
    expect(hasPageChanges(mixed.apply(), fromMarkdown(table("Tue", "Museum")))).toBe(
      false,
    );
  });
  it("says when both changed the same part", () => {
    const { changes } = review(
      PAGE.replace("Friday", "Sunday"),
      PAGE,
      PAGE.replace("Friday", "Saturday"),
    );
    expect(changes).toMatchObject([{ isConflict: true }]);
    expect(words(changes[0]!.before)).toBe("Leave on Sunday.");
    const gone = review(
      PAGE.replace("Bring a tent.\n\n", ""),
      PAGE,
      PAGE.replace("a tent", "two tents"),
    );
    expect(gone.changes).toMatchObject([{ isConflict: true }]);
  });
  it("has nothing left when the page already says it", () => {
    const next = `${PAGE.replace("Friday", "Saturday")}\n\nBring shoes.`;
    expect(review(next, PAGE, next).changes).toEqual([]);
  });
  it("starts from and ends with an empty page", () => {
    expect(all("", "", "Hello")).toBe("Hello");
    schema.nodeFromJSON(review("Hello", "Hello", "").apply()).check();
  });
  it("gives a page the editor can open when both changed the same block", () => {
    const toggle = (title: string) =>
      `<details>\n<summary>${title}</summary>\n\nStays the same here\n\n</details>`;
    const line = (...paragraphs: string[]) => `- ${paragraphs.join("\n\n  ")}\n  - Kid`;
    const [one, two] = ["Pack the tent", "Bring some water"];
    for (const [before, theirs, ours, expected, isConflict] of [
      [toggle("Packing"), toggle("Luggage"), toggle("Things"), toggle("Luggage"), true],
      [`- ${one}\n- ${two}`, `- ${one}`, `- ${two}`, "", false],
      [
        `> [!NOTE]\n> ${one}\n>\n> ${two}`,
        `> [!NOTE]\n> ${one}`,
        `> [!NOTE]\n> ${two}`,
        "",
        false,
      ],
      [line(one, two), line(one), line(two), line(one), true],
    ] as const) {
      const { changes, apply } = review(ours, before, theirs);
      schema.nodeFromJSON(apply()).check();
      expect(words(apply())).toBe(expected);
      expect(changes.map((change) => change.isConflict)).toEqual([isConflict]);
      expect(words(apply([]))).toBe(ours);
    }
  });
  it("keeps both texts, and says so, when both replaced the same block", () => {
    const { changes, apply } = review(
      "Entirely mine",
      "Old words",
      "Something different",
    );
    expect(changes).toMatchObject([{ isConflict: true }]);
    expect(words(apply())).toBe("Entirely mine\n\nSomething different");
  });
  it("uses all, none or some of any suggestion, and gives a page the editor can open", () => {
    let seed = 7;
    const pick = (below: number) =>
      (seed = (seed * 1103515245 + 12345) % 2147483648) % below;
    const text = () =>
      Array.from(
        { length: 1 + pick(5) },
        () => ["sun", "sea", "**map**", "bus"][pick(4)],
      ).join(" ");
    const make = [
      () => `## ${text()}`,
      text,
      () => `- [${pick(2) ? "x" : " "}] ${text()}\n- [ ] ${text()}`,
      () => `- ${text()}\n  - ${text()}`,
      () => `> ${text()}`,
      () => `| a | b |\n| --- | --- |\n| ${text()} | ${text()} |`,
      () => "---",
    ];
    const block = () => make[pick(make.length)]!();
    const change = (blocks: string[]) =>
      blocks.flatMap((b) => [[b], [b], [], [block()], [b, text()]][pick(5)]!);
    for (let round = 0; round < 300; round++) {
      const base = Array.from({ length: pick(7) }, block);
      const [before, theirs, ours] = [base, change(base), change(base)].map((blocks) =>
        fromMarkdown(blocks.join("\n\n")),
      );
      const alone = reviewChanges(before, before, theirs);
      expect(alone.changes.some(({ isConflict }) => isConflict)).toBe(false);
      expect(hasPageChanges(alone.apply(), theirs)).toBe(false);
      expect(hasPageChanges(alone.apply([]), before)).toBe(false);
      expect(reviewChanges(ours, before, before).changes).toEqual([]);
      expect(reviewChanges(theirs, before, theirs).changes).toEqual([]);
      const both = reviewChanges(ours, before, theirs);
      expect(hasPageChanges(both.apply([]), ours)).toBe(false);
      schema.nodeFromJSON(both.apply()).check();
      schema
        .nodeFromJSON(
          both.apply(both.changes.filter(({ id }) => id % 2).map(({ id }) => id)),
        )
        .check();
    }
  });
});
