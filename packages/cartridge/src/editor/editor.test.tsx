// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { findBlocks } from "./blocks";
import { checklistOf, fromMarkdown, toMarkdown } from "./document";
import { Editor } from "./editor";

afterEach(cleanup);

const PAGE = `# Trip

Some **bold**, *slanted* and ~~old~~ words with a [link](/sandbox/abc).

- [x] Book flights
- [ ] Pack
  - [ ] Socks

| Day | Plan |
| --- | --- |
| Mon | Beach |

> Bring sunscreen

---

1. First
2. Second`;

describe("document", () => {
  it("keeps everything when it goes to Markdown and back, however often", () => {
    const once = toMarkdown(fromMarkdown(PAGE));
    expect(toMarkdown(fromMarkdown(once))).toBe(once);
    for (const part of [
      "# Trip",
      "**bold**",
      "~~old~~",
      "[link](/sandbox/abc)",
      "- [x] Book flights",
      "- [ ] Socks",
      "Beach",
      "> Bring sunscreen",
      "2. Second",
    ])
      expect(once).toContain(part);
  });
  it("lists the lines of every checklist, nested ones too", () => {
    expect(checklistOf(fromMarkdown(PAGE))).toEqual([
      { text: "Book flights", isDone: true },
      { text: "Pack", isDone: false },
      { text: "Socks", isDone: false },
    ]);
  });
  it("is empty Markdown for an empty page", () => {
    expect(toMarkdown({ type: "doc", content: [{ type: "paragraph" }] })).toBe("");
  });
});

describe("blocks", () => {
  it("finds blocks by other names, and pages only once you type", () => {
    const links = [{ label: "Oil change", href: "/sandbox/1" }];
    expect(findBlocks("todo", links).map((b) => b.label)).toEqual(["Checklist"]);
    expect(findBlocks("oil", links).map((b) => b.label)).toEqual(["Oil change"]);
    expect(findBlocks("", links).some((b) => b.id.startsWith("link-"))).toBe(false);
  });
});

describe("Editor", () => {
  it("has a name and a toolbar", () => {
    render(<Editor aria-label="Page" defaultValue={fromMarkdown(PAGE)} />);
    expect(screen.getByRole("textbox", { name: "Page" }).textContent).toContain("Trip");
    expect(screen.getByRole("toolbar", { name: "Formatting" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Book flights" })).toBeTruthy();
  });
  it("can't be changed when it is read only", () => {
    render(<Editor aria-label="Page" isReadOnly defaultValue={fromMarkdown(PAGE)} />);
    const text = screen.getByRole("textbox", { name: "Page" });
    expect(text.getAttribute("contenteditable")).toBe("false");
    expect(text.getAttribute("aria-readonly")).toBe("true");
    expect(screen.queryByRole("toolbar")).toBeNull();
  });
  it("never makes a link that runs code", () => {
    const { container } = render(
      <Editor
        aria-label="Page"
        defaultValue={{
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: ["javascript:alert(1)", "//evil.test", "data:text/html,x"].map(
                (href) => ({
                  type: "text",
                  text: href,
                  marks: [{ type: "link", attrs: { href } }],
                }),
              ),
            },
          ],
        }}
      />,
    );
    const links = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(links.filter(Boolean)).toEqual([]);
  });
});
