// @vitest-environment jsdom
import { Editor as TiptapEditor } from "@tiptap/core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { duplicateBlock, moveBlock, turnInto } from "./block-actions";
import { findBlocks, findLinks } from "./blocks";
import {
  checklistOf,
  contentExtensions,
  fromMarkdown,
  linkChecklist,
  toMarkdown,
} from "./document";
import { Editor } from "./editor";
import { ImagesWaiting, addImages } from "./images";
import { LinkedLines } from "./linked-lines";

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
      { text: "Book flights", isDone: true, links: [] },
      { text: "Pack", isDone: false, links: [] },
      { text: "Socks", isDone: false, links: [] },
    ]);
  });
  it("keeps images and what they show", () => {
    const image = "![The old roof](sandbox:1/2.webp)";
    expect(fromMarkdown(image).content?.[0]).toMatchObject({
      type: "image",
      attrs: { src: "sandbox:1/2.webp", alt: "The old roof" },
    });
    expect(toMarkdown(fromMarkdown(`Before\n\n${image}\n\nAfter`))).toBe(
      `Before\n\n${image}\n\nAfter`,
    );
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

describe("richer blocks", () => {
  const RICH = `<details>
<summary>Packing **list**</summary>

Socks

- One
- Two

<details>
<summary>Inside</summary>

Deep

</details>

</details>

> [!WARNING]
> Passport runs out
>
> - Renew it

> A plain quote

Some ==bright== words`;
  const open = (text: string) =>
    new TiptapEditor({ extensions: contentExtensions, content: fromMarkdown(text) });
  const wordsOf = (editor: TiptapEditor) => toMarkdown(editor.getJSON());

  it("keeps toggles, callouts and highlights in Markdown", () => {
    const value = fromMarkdown(RICH);
    expect(value.content?.map(({ type }) => type)).toEqual([
      "toggle",
      "callout",
      "blockquote",
      "paragraph",
    ]);
    expect(value.content?.[1]?.attrs?.tone).toBe("warning");
    expect(toMarkdown(value)).toBe(RICH);
  });
  it("moves and copies blocks, and stops at the ends", () => {
    const editor = open("One\n\nTwo");
    expect(moveBlock(editor, 0, -1)).toBe(false);
    expect(moveBlock(editor, 0, 1)).toBe(true);
    expect(wordsOf(editor)).toBe("Two\n\nOne");
    expect(moveBlock(editor, 5, 1)).toBe(false);
    duplicateBlock(editor, 0);
    expect(wordsOf(editor)).toBe("Two\n\nTwo\n\nOne");
    editor.destroy();
  });
  it("turns one kind into another and keeps the words", () => {
    const editor = open("Pack **socks**\n\nAfter");
    const steps: [string, string][] = [
      ["heading-2", "## Pack **socks**"],
      ["checklist", "- [ ] Pack **socks**"],
      ["callout", "> [!NOTE]\n> Pack **socks**"],
      ["toggle", "<details>\n<summary>Pack **socks**</summary>"],
      ["text", "Pack **socks**"],
    ];
    for (const [id, expected] of steps) {
      turnInto(editor, 0, id);
      expect(wordsOf(editor), id).toContain(expected);
      expect(wordsOf(editor), id).toContain("After");
    }
    editor.destroy();
  });
  it("links with @, and has room for your own blocks", () => {
    const links = [{ label: "Oil change", href: "/w/1" }];
    expect(findLinks("", links).map((b) => b.label)).toEqual(["Oil change"]);
    const mine = { id: "page", label: "New page", Icon: () => null, onInsert: () => {} };
    expect(findBlocks("", [], undefined, [mine as never])[0]?.label).toBe("New page");
  });
  it("has no bar until words are picked when it is plain", () => {
    const { container } = render(<Editor aria-label="Page" isPlain />);
    expect(container.querySelector(".ct-editor__floating[data-shown]")).toBeNull();
  });
});

describe("linked lines", () => {
  const LINES = "- [ ] [Roof](/t/1)\n- [ ] [Deck](/t/2)\n- [ ] Paint";
  const page = (isLinkDone: (href: string) => boolean | undefined, tell = vi.fn()) => {
    const onChange = vi.fn();
    const view = (isDone: typeof isLinkDone) => (
      <Editor
        aria-label="Page"
        defaultValue={fromMarkdown(LINES)}
        isLinkDone={isDone}
        onLinkDoneChange={tell}
        onChange={onChange}
      />
    );
    const { rerender } = render(view(isLinkDone));
    return { tell, onChange, show: (next: typeof isLinkDone) => rerender(view(next)) };
  };
  const box = (name: string) => screen.getByRole<HTMLInputElement>("checkbox", { name });

  it("can be made from plain ones, keeping links they already have", () => {
    const value = fromMarkdown(
      "- [ ] Pack\n  - [x] **Warm** socks\n- [ ] See [map](https://a.test)",
    );
    expect(toMarkdown(linkChecklist(value, { 1: "/t/1", 2: "/t/2" }))).toBe(
      "- [ ] Pack\n  - [x] [**Warm** socks](/t/1)\n- [ ] See [map](https://a.test) [Open](/t/2)",
    );
  });
  it("show what they link to, without counting that as a change", () => {
    const { show, onChange, tell } = page((href) => (href === "/t/1" ? true : undefined));
    expect(box("Roof").checked).toBe(true);
    expect(box("Deck").checked).toBe(false);
    show((href) => (href === "/t/2" ? true : href === "/t/1" ? false : undefined));
    expect(box("Roof").checked).toBe(false);
    expect(box("Deck").checked).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
    expect(tell).not.toHaveBeenCalled();
  });
  it("tell you when they are ticked, and go back if it didn't work", () => {
    const { show, tell } = page((href) => (href.startsWith("/t/") ? false : undefined));
    fireEvent.click(box("Roof"));
    expect(tell.mock.calls).toEqual([["/t/1", true]]);
    fireEvent.click(box("Paint"));
    expect(tell).toHaveBeenCalledTimes(1);
    show((href) => (href.startsWith("/t/") ? false : undefined));
    expect(box("Roof").checked).toBe(false);
    expect(box("Paint").checked).toBe(true);
  });
});

describe("linked lines that move", () => {
  const start = () => {
    const editor = new TiptapEditor({
      extensions: contentExtensions,
      content: fromMarkdown("- [x] [Roof repair](/t/1)\n- [ ] Paint"),
    });
    const lines = new LinkedLines();
    const isLinkDone = (href: string) => (href === "/t/1" ? true : undefined);
    lines.show(editor, isLinkDone);
    return { editor, told: () => lines.changed(editor, isLinkDone) };
  };

  it("aren't a tick when one is split", () => {
    const { editor, told } = start();
    editor.chain().setTextSelection(7).splitListItem("taskItem").run();
    expect(told()).toEqual([]);
    const states: boolean[] = [];
    editor.state.doc.descendants((node) => {
      if (node.type.name === "taskItem") states.push(node.attrs.checked);
    });
    expect(states).toEqual([true, true, false]);
    expect(told()).toEqual([]);
  });

  it("aren't a tick when one is removed and comes back", () => {
    const { editor, told } = start();
    editor.commands.deleteRange({ from: 1, to: 16 });
    expect(told()).toEqual([]);
    editor.commands.insertContentAt(0, fromMarkdown("- [ ] [Roof repair](/t/1)"));
    expect(told()).toEqual([]);
  });
});

describe("images", () => {
  const photo = () => new File(["x"], "roof.jpg", { type: "image/jpeg" });
  const start = (text = "First\n\nSecond") =>
    new TiptapEditor({
      extensions: [...contentExtensions, ImagesWaiting],
      content: fromMarkdown(text),
    });
  it("go after the line you are on, in order, while you keep typing", async () => {
    const editor = start();
    const finish: ((src: string) => void)[] = [];
    const save = () => new Promise<string>((resolve) => finish.push(resolve));
    const adding = addImages(editor, [photo(), photo()], save, 3);
    expect(editor.view.dom.textContent).toContain("Adding image…");
    editor.commands.insertContentAt(1, "Very ");
    const cursor = editor.state.selection.from;
    finish[0]!("app:1");
    await vi.waitFor(() => expect(finish).toHaveLength(2));
    finish[1]!("app:2");
    await adding;
    expect(editor.state.selection.from).toBe(cursor);
    expect(toMarkdown(editor.getJSON())).toBe(
      "Very First\n\n![](app:1)\n\n![](app:2)\n\nSecond",
    );
    expect(editor.view.dom.textContent).not.toContain("Adding image…");
    editor.destroy();
  });
  it("leave nothing behind when saving fails", async () => {
    const editor = start();
    await addImages(editor, [photo()], () => Promise.reject(new Error("offline")), 3);
    expect(toMarkdown(editor.getJSON())).toBe("First\n\nSecond");
    expect(editor.view.dom.textContent).not.toContain("Adding image…");
    editor.destroy();
  });
  it("fit inside a checklist line", async () => {
    const editor = start("- [ ] Roof");
    await addImages(editor, [photo()], () => Promise.resolve("app:1"), 5);
    expect(checklistOf(editor.getJSON())).toMatchObject([
      { text: "Roof", isDone: false },
    ]);
    expect(JSON.stringify(editor.getJSON())).toContain("app:1");
    editor.destroy();
  });
  it("are only offered when they can be saved", () => {
    expect(findBlocks("photo", [])).toEqual([]);
    expect(findBlocks("photo", [], () => {}).map((b) => b.label)).toEqual(["Image"]);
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
