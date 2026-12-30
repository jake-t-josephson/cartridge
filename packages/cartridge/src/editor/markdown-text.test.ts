import { getSchema } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import {
  contentExtensions,
  type EditorValue,
  fromMarkdown,
  toMarkdown,
} from "./document";

const schema = getSchema(contentExtensions);
const open = (value: EditorValue) => {
  const node = schema.nodeFromJSON(value);
  node.check();
  return node;
};
const page = (...content: EditorValue[]): EditorValue => ({ type: "doc", content });
const text = (words: string, ...marks: NonNullable<EditorValue["marks"]>) => ({
  type: "text",
  text: words,
  marks,
});
const p = (...content: (string | EditorValue)[]): EditorValue => ({
  type: "paragraph",
  content: content.map((part) => (typeof part === "string" ? text(part) : part)),
});
const image = (src: string, alt = "") => ({ type: "image", attrs: { src, alt } });
const link = (href: string) => ({ type: "link", attrs: { href } });
const line = (...content: EditorValue[]) => ({ type: "listItem", content });
const list = (...content: EditorValue[]) => ({ type: "bulletList", content });
const code = (words: string) => ({ type: "codeBlock", content: [text(words)] });
const toggle = (title: EditorValue[], ...content: EditorValue[]) => ({
  type: "toggle",
  content: [{ type: "toggleTitle", content: title }, ...content],
});
const callout = (...content: EditorValue[]) => ({ type: "callout", content });
const back = (value: EditorValue) => open(fromMarkdown(toMarkdown(value)));

describe("Markdown and back", () => {
  it.each([
    "# not a heading",
    "- not a list",
    "+ not a list",
    "2026. A good year",
    "1) one",
    "---",
    "Total\n---",
    "a | b\n--- | ---",
    "a ==b== c and C++ and D++",
    "*a* _b_ `c` ~~d~~ [e](f)",
    "a < b & c > d &amp; <b>",
    "C:\\new\\*x",
    "👨‍👩‍👧 é 🇫🇷",
  ])("keeps the words %j as words", (words) => {
    expect(back(page(p(words))).toJSON()).toEqual(open(page(p(words))).toJSON());
  });
  it("keeps an address that is only typed", () => {
    for (const address of ["https://a.test/x_y_z", "https://a.test/?a=1&b=2"]) {
      const read = back(page(p(`See ${address}, or ${address}<br>`)));
      expect(read.textContent).toBe(`See ${address}, or ${address}<br>`);
      const words = read.firstChild!.children;
      expect(words[1]!.marks[0]!.attrs.href).toBe(address);
      expect(words[3]!.marks[0]!.attrs.href).toBe(address);
    }
  });
  it.each([
    ["an address with spaces or a bracket", p(text("w", link("https://a.test/c d)")))],
    ["a highlight with =", p(text("a=b", { type: "highlight" }))],
    [
      "overlapping looks",
      p(
        text("a", { type: "bold" }),
        text("b", { type: "bold" }, { type: "italic" }),
        text("c", { type: "italic" }),
      ),
    ],
    ["a heading that ends in #", { type: "heading", content: [text("C #")] }],
    ["code with a fence in it", code("a\n```js\nx\n```\nb")],
    ["code that starts with a fence", code("```\nx")],
    ["code with a closing tag in a toggle", toggle([text("a")], code("</details>"))],
    ["an image in a list", list(line(p("a"), image("app:1", "b")), line(p("c")))],
    ["an image with brackets", image("app:1 (2).webp", "a [b]")],
    [
      "a callout in a list",
      list(line(p("a"), callout(p("x"), p("y")), p(text("z", { type: "bold" })))),
    ],
    [
      "a toggle in a list",
      list(line(p("a"), toggle([text("t")], p("x"), code("q\n  r")))),
    ],
    ["an empty line in a list", list(line({ type: "paragraph" }), line(p("b")))],
  ])("keeps %s", (_, block) => {
    expect(back(page(block)).toJSON()).toEqual(open(page(block)).toJSON());
  });
  it("keeps the words of a heading or toggle on one line", () => {
    const words = [text("a"), { type: "hardBreak" }, text("b")];
    const read = back(page({ type: "heading", content: words }, toggle(words, p("c"))));
    expect(read.children.map((block) => block.textContent)).toEqual(["a b", "a bc"]);
  });
  it("starts a new line in a table cell, also without a browser", () => {
    const table = "| a |\n| --- |\n| x<br>y |";
    const cell = open(fromMarkdown(table)).firstChild!.child(1).child(0).firstChild!;
    expect(cell.children.map(({ type }) => type.name)).toEqual([
      "text",
      "hardBreak",
      "text",
    ]);
  });
  it.each([
    "See ![Map](https://a.test/m.png) here",
    "| a |\n| - |\n| ![Map](https://a.test/m.png) |",
    "- ![Map](https://a.test/m.png)",
    "# ![Map](https://a.test/m.png)",
    "<details>\n<summary>![Map](https://a.test/m.png)</summary>\n</details>",
    ">",
  ])("gives a page the editor can open for %j", (markdown) => {
    const read = open(fromMarkdown(markdown));
    if (markdown !== ">") expect(JSON.stringify(read)).toContain("Map");
  });
  it("keeps every word and address of any page", () => {
    let seed = 5;
    const pick = (below: number) =>
      Math.floor(
        ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) * below,
      );
    const one = <T>(list: T[]) => list[pick(list.length)]!;
    const bits = [
      "sun",
      "a_b",
      "*",
      "**",
      "_",
      "`",
      "[x]",
      "(y)",
      "](",
      "!",
      "#",
      "-",
      "+",
      "1.",
      ">",
      "<b>",
      "&amp;",
      "|",
      "\\",
      "~~",
      "==",
      "=",
      "++",
      "https://a.test/x_y?a=1&b=2",
      "---",
      "[!NOTE]",
      "<br>",
      "</details>",
      "```",
    ];
    const some = () =>
      Array.from({ length: 1 + pick(5) }, () => one(bits)).join(one([" ", ""]));
    const words = () =>
      p(
        ...Array.from({ length: 1 + pick(3) }, () => [
          one([
            () => text(`${some()} `),
            () => text(`${some()} `),
            () => text(some(), { type: "code" }),
            () => text(some(), link(one(["/a", "/x)", "https://a.test/c_(d)?x=1&y=2"]))),
          ])(),
          text(" "),
        ]).flat(),
      );
    const block = (depth: number): EditorValue => {
      const inside = () => [words(), ...(depth < 2 ? [block(depth + 1)] : [])];
      const cells = (type: string) => ({
        type: "tableRow",
        content: [0, 1].map(() => ({ type, content: [words()] })),
      });
      return one<() => EditorValue>([
        words,
        () => code(some()),
        () => ({ type: "blockquote", content: inside() }),
        () => callout(...inside()),
        () => toggle(words().content!, ...inside()),
        () => list(line(...inside()), line(words())),
        () => ({ type: "table", content: [cells("tableHeader"), cells("tableCell")] }),
        () => image("app:1 (2).png", "a [b]"),
      ])();
    };
    const saying = (value: EditorValue): string =>
      `${value.text ?? ""}${String(value.attrs?.src ?? "")}${(value.marks ?? [])
        .map(({ attrs }) => attrs?.href)
        .filter((href) => href && href !== value.text)
        .join("")}${(value.content ?? []).map(saying).join("")}`.replace(/\s/g, "");
    for (let round = 0; round < 500; round++) {
      const value = page(block(0));
      expect(saying(back(value).toJSON()), toMarkdown(value)).toBe(saying(value));
    }
  });
  it("keeps the lines of a list in a table cell apart", () => {
    const paragraph = (text: string) => ({
      type: "paragraph",
      content: [{ type: "text", text }],
    });
    const items = ["Tent", "Water"].map((text) => ({
      type: "listItem",
      content: [paragraph(text)],
    }));
    const cell = { type: "tableCell", content: [{ type: "bulletList", content: items }] };
    const row = { type: "tableRow", content: [cell] };
    const page = { type: "doc", content: [{ type: "table", content: [row] }] };
    expect(toMarkdown(page)).toContain("- Tent<br>- Water");
  });
});
