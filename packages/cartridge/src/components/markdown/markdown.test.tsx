// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { highlight } from "../../utils/highlight";
import { Markdown } from "./markdown";
import { readMarkdown } from "./read-markdown";

afterEach(cleanup);
const show = (text: string) => render(<Markdown>{text}</Markdown>).container;
const linksIn = (text: string) =>
  [...show(text).querySelectorAll("a")].map((a) => [
    a.textContent,
    a.getAttribute("href"),
  ]);

describe("Markdown", () => {
  it("never puts a link in a link", () => {
    expect(linksIn("[https://a.test](https://a.test)")).toEqual([
      ["https://a.test", "https://a.test"],
    ]);
    cleanup();
    expect(linksIn("[![Map](https://a.test/m.png)](https://b.test)")).toEqual([
      ["Map", "https://b.test"],
    ]);
  });
  it("keeps the whole address", () => {
    expect(
      linksIn(
        "(https://a.test/c_(d)), [b](<https://a.test/x y>) [c](/c 'Title') https://a.test/?a=1&amp;b=2",
      ).map(([, href]) => href),
    ).toEqual([
      "https://a.test/c_(d)",
      "https://a.test/x y",
      "/c",
      "https://a.test/?a=1&b=2",
    ]);
  });
  it("keeps unsafe addresses out, however they are written", () => {
    expect(
      linksIn(
        "[a](javascript&#58;alert(1)) [b](/&#9;/evil.test) [c](</&#10;/evil.test>) [d](<java\nscript:x>) [e](&#106;avascript:x)",
      ),
    ).toEqual([]);
  });
  it("reads the letters `toMarkdown` writes in another way", () => {
    expect(show("a &lt;b&gt; &amp;amp; \\&lt; C\\+\\+").textContent).toBe(
      "a <b> &amp; &lt; C++",
    );
    expect(show("| a |\n| - |\n| x<br>y |").querySelector("td br")).toBeTruthy();
    expect(show("**\\`** ==a=b==").innerHTML).toContain(
      "<strong>`</strong> <mark>a=b</mark>",
    );
  });
  it("keeps tabs in code", () => {
    const text = "```make\nall:\n\techo hi\n```\n\n- a\n\n  ```\n  \tb\n  ```";
    const [first, list] = readMarkdown(text);
    expect(first).toMatchObject({ code: "all:\n\techo hi" });
    expect(list).toMatchObject({ items: [{ children: [{}, { code: "\tb" }] }] });
  });
  it("keeps cells a table has no column for", () => {
    expect(show("| a | b |\n| - | - |\n| `x|y` | z |").textContent).toContain("z");
  });
  it("doesn't turn a year at the start of a line into a list", () => {
    const container = show("We moved in\n2020. It rained.");
    expect(container.querySelector("ol")).toBeNull();
    expect(container.textContent).toContain("2020. It rained.");
  });
  it("shows an empty line of a checklist", () => {
    expect(show("- [ ]\n- [x] Pack").querySelectorAll("input")).toHaveLength(2);
  });
  it("stays quick on very long text made to be slow", () => {
    const start = performance.now();
    for (const bit of ["**a ", "__a ", "*a ", "https://a(b", "[a](x '", "&#1"])
      readMarkdown(bit.repeat(50_000));
    highlight("\n  ".repeat(20_000), "css");
    expect(performance.now() - start).toBeLessThan(3000);
  });
});
