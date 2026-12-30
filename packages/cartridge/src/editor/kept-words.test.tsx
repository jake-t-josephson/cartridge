// @vitest-environment jsdom
import { Editor as TiptapEditor } from "@tiptap/core";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Canvas } from "../canvas";
import { giveSizes } from "../utils/test-sizes";
import { DocumentDiff } from "./document-diff";
import {
  contentExtensions,
  type EditorValue,
  fromMarkdown,
  toMarkdown,
} from "./document";
import { Editor } from "./editor";
import { ImagesWaiting, addImages } from "./images";

const nowhere = new DOMRect();
beforeAll(() => {
  giveSizes();
  Range.prototype.getClientRects = () => [nowhere] as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = () => nowhere;
});
afterEach(cleanup);

const paragraph = (text: string, marks?: { type: string }[]): EditorValue => ({
  type: "paragraph",
  content: [{ type: "text", text, ...(marks && { marks }) }],
});
const textbox = () => screen.getByRole("textbox", { name: "Page", hidden: true });
const inside = () => (textbox() as unknown as { editor: TiptapEditor }).editor;

describe("a page with something the editor doesn't know", () => {
  const page: EditorValue = {
    type: "doc",
    content: [
      paragraph("Before"),
      { type: "mystery", content: [paragraph("Inside")] },
      paragraph("Looks", [{ type: "sparkles" }]),
      { type: "paragraph", content: [{ type: "text", text: "" }] },
    ],
  };
  it("still opens with every word", () => {
    render(<Editor aria-label="Page" defaultValue={page} />);
    expect(toMarkdown(inside().getJSON())).toBe("Before\n\nInside\n\nLooks");
  });
  it("can still be compared", () => {
    render(<DocumentDiff aria-label="Changes" before={null} after={page} />);
    expect(screen.getByRole("group").textContent).toContain("Inside");
  });
});

describe("Editor", () => {
  it("gives the rest of its props to its element", () => {
    const { container } = render(
      <Editor aria-label="Page" id="page" data-x="1" title="Mine" className="own" />,
    );
    expect(
      container.querySelector("#page.ct-editor.own[data-x='1'][title]"),
    ).toBeTruthy();
  });
  it("shows a new hint", () => {
    const view = render(<Editor aria-label="Page" placeholder="One" />);
    view.rerender(<Editor aria-label="Page" placeholder="Two" />);
    expect(
      textbox().querySelector("[data-placeholder]")?.getAttribute("data-placeholder"),
    ).toBe("Two");
  });
  it("changes nothing by opening a page, or by a new hint", async () => {
    const onChange = vi.fn();
    const page = fromMarkdown("Goal\n\n- Run a 5k");
    const view = render(
      <Editor aria-label="Page" defaultValue={page} onChange={onChange} />,
    );
    const lines = textbox().children.length;
    view.rerender(
      <Editor
        aria-label="Page"
        defaultValue={page}
        onChange={onChange}
        placeholder="Two"
      />,
    );
    await act(async () => {});
    expect(textbox().children).toHaveLength(2);
    expect(lines).toBe(2);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("wakes up after a server without a warning", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const both = (
      <>
        <Editor aria-label="Page" defaultValue={fromMarkdown("Hello")} />
        <Canvas aria-label="Plan" />
      </>
    );
    const box = document.body.appendChild(document.createElement("div"));
    box.innerHTML = renderToString(both);
    const root = await act(async () => hydrateRoot(box, both));
    expect(textbox().textContent).toContain("Hello");
    expect(error).not.toHaveBeenCalled();
    await act(async () => root.unmount());
    box.remove();
    error.mockRestore();
  });
});

describe("pasting", () => {
  const paste = (at: number, text: string, html = "") => {
    render(<Editor aria-label="Page" defaultValue={fromMarkdown("One two")} />);
    act(() => void inside().commands.setTextSelection(at));
    const data: Record<string, string> = { "text/html": html, "text/plain": text };
    const getData = (type: string) => data[type] ?? "";
    fireEvent.paste(textbox(), { clipboardData: { files: [], getData } });
    return toMarkdown(inside().getJSON());
  };
  it("keeps a sentence whole when a few Markdown words go into it", () =>
    expect(paste(5, "**and** ")).toBe("One **and** two"));
  it("knows a checklist from Google Docs, and what is done", () => {
    const line = (text: string, isDone: boolean) =>
      `<li role="checkbox" aria-checked="${isDone}"><img src="data:x" alt="checked"><p>${text}</p></li>`;
    const html = `<p>List</p><ul>${line("Tent", true)}${line("Water", false)}</ul><p>End</p>`;
    expect(paste(8, "x", html)).toContain("- [x] Tent\n- [ ] Water");
  });
});

describe("the link dialog", () => {
  const change = async (text: string, at: number, address: string) => {
    render(<Editor aria-label="Page" defaultValue={fromMarkdown(text)} />);
    act(() => void inside().commands.setTextSelection(at));
    await userEvent.click(screen.getByRole("button", { name: /^(Change link|Link)$/ }));
    const field = await screen.findByRole<HTMLInputElement>("textbox", {
      name: "Address",
    });
    const before = field.value;
    fireEvent.change(field, { target: { value: address } });
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    return before;
  };
  it("starts with the address of the link the cursor is in", async () => {
    const before = await change(
      "[One](https://one.test) and [two](https://two.test)",
      11,
      "",
    );
    expect(before).toBe("https://two.test");
    expect(toMarkdown(inside().getJSON())).toBe("[One](https://one.test) and two");
  });
  it("writes to a mail address", async () => {
    await change("[One](https://one.test)", 2, "me@one.test");
    expect(toMarkdown(inside().getJSON())).toBe("[One](mailto:me@one.test)");
  });
  it("knows a port isn't a protocol", async () => {
    await change("[One](https://one.test)", 2, "localhost:3000");
    expect(toMarkdown(inside().getJSON())).toBe("[One](https://localhost:3000)");
  });
  it("says so when it can't be a link", async () => {
    await change("[One](https://one.test)", 2, "javascript:alert(1)");
    expect(screen.getByText(/can't be a link/)).toBeTruthy();
    expect(toMarkdown(inside().getJSON())).toBe("[One](https://one.test)");
  });
});

describe("an image on its way", () => {
  const photo = () => new File(["x"], "roof.jpg", { type: "image/jpeg" });
  const open = (text: string) =>
    new TiptapEditor({
      extensions: [...contentExtensions, ImagesWaiting],
      content: fromMarkdown(text),
    });
  it("is kept when its place is gone", async () => {
    const editor = open("First\n\nSecond");
    let finish = (_src: string) => {};
    const adding = addImages(
      editor,
      [photo()],
      () => new Promise((resolve) => (finish = resolve)),
      3,
    );
    editor.commands.setContent(fromMarkdown("New"));
    finish("app:1");
    await adding;
    expect(toMarkdown(editor.getJSON())).toBe("New\n\n![](app:1)");
    editor.destroy();
  });
  it("is one step to undo, apart from what was typed", async () => {
    const editor = open("First");
    editor.commands.insertContentAt(6, " line");
    await addImages(editor, [photo()], () => Promise.resolve("app:1"), 3);
    editor.commands.undo();
    expect(toMarkdown(editor.getJSON())).toBe("First line");
    editor.destroy();
  });
  it("leaves nothing behind when saving throws at once", async () => {
    const editor = open("First");
    await addImages(
      editor,
      [photo()],
      () => {
        throw new Error("no");
      },
      3,
    );
    expect(editor.view.dom.textContent).not.toContain("Adding image…");
    editor.destroy();
  });
});

describe("DocumentDiff", () => {
  const same = ["One", "Two", "Three", "Four"].join("\n\n");
  it("folds again for another page, and hides web images when asked later", async () => {
    const show = (text: string, allowsWebImages = true) => (
      <DocumentDiff
        aria-label="Changes"
        allowsWebImages={allowsWebImages}
        before={fromMarkdown(same)}
        after={fromMarkdown(`${same}\n\n${text}`)}
      />
    );
    const view = render(show("New"));
    await userEvent.click(screen.getByRole("button", { name: /unchanged/ }));
    expect(screen.queryByRole("button", { name: /unchanged/ })).toBeNull();
    view.rerender(show("Newer"));
    expect(screen.getByRole("button", { name: /unchanged/ })).toBeTruthy();
    const image = fromMarkdown("![A](https://a.test/b.png)");
    const picture = (allows: boolean) => (
      <DocumentDiff
        aria-label="Changes"
        before={null}
        after={image}
        allowsWebImages={allows}
      />
    );
    view.rerender(picture(true));
    view.rerender(picture(false));
    expect(screen.getByText("https://a.test/b.png")).toBeTruthy();
  });
});
