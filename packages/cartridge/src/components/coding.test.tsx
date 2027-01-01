// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Chat,
  ChatInput,
  ChatMessage,
  ChatStep,
  CodeBlock,
  Diff,
  DiffList,
  HtmlContent,
  Markdown,
  hasWebImages,
} from "../index";
import { DocumentDiff, fromMarkdown } from "../editor";
import { giveSizes } from "../utils/test-sizes";
import { readMarkdown } from "./markdown/read-markdown";

beforeAll(() => giveSizes());
afterEach(cleanup);

describe("CodeBlock", () => {
  it("copies the code and says so", async () => {
    const user = userEvent.setup();
    render(
      <CodeBlock
        title="a.ts"
        code={"const a = 1;\n"}
        showLineNumbers
        markedLines={[1]}
      />,
    );
    expect(screen.getByRole("region", { name: "a.ts" }).textContent).toBe(
      "const a = 1;\n",
    );
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(await navigator.clipboard.readText()).toBe("const a = 1;");
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
  });
});

describe("Diff", () => {
  const long = Array.from({ length: 40 }, (_, i) => `line ${i}`).join("\n");
  it("folds what stayed the same and opens it with a press", async () => {
    render(
      <Diff title="a.txt" before={long} after={long.replace("line 20", "line twenty")} />,
    );
    const table = screen.getByRole("table", { name: "a.txt" });
    expect(screen.getByRole("img", { name: "1 Added, 1 Removed" })).toBeTruthy();
    expect(table.textContent).not.toContain("line 5");
    await userEvent.click(screen.getByRole("button", { name: "17 unchanged" }));
    expect(table.textContent).toContain("line 5");
    expect(within(table).getByRole("img", { name: "Added" }).textContent).toBe("+");
  });
  it("puts old and new side by side, and reads a patch", () => {
    render(<Diff title="a.sql" layout="split" patch={"@@ -4,2 +4,2 @@\n a\n-b\n+c"} />);
    const rows = screen.getAllByRole("row");
    expect(
      within(rows.at(-1)!)
        .getAllByRole("cell")
        .map((c) => c.textContent),
    ).toEqual(["5", "−b", "5", "+c"]);
  });
  it("changes its layout while it is open", () => {
    const { rerender } = render(<Diff before="a" after="b" />);
    rerender(<Diff before="a" after="b" layout="split" />);
    expect(screen.getAllByRole("row")).toHaveLength(1);
  });
  it("says when nothing changed", () => {
    render(<Diff before="a" after="a" />);
    expect(screen.getByText("Nothing changed")).toBeTruthy();
  });
  it("lists files and closes one", async () => {
    render(
      <DiffList
        files={[
          { title: "a.ts", before: "a", after: "b" },
          { title: "b.ts", after: "new" },
        ]}
      />,
    );
    expect(screen.getAllByRole("table")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: /a\.ts/ }));
    expect(screen.getAllByRole("table")).toHaveLength(1);
  });
});

describe("DiffList, on its outer element", () => {
  it("has its own class beside yours", () => {
    const { container } = render(
      <DiffList className="own" data-x="1" files={[{ title: "a.ts", after: "a" }]} />,
    );
    expect(container.querySelector(".ct-diff-list.own[data-x='1']")).toBeTruthy();
  });
});

describe("Diff, with other text later", () => {
  it("folds again", async () => {
    const lines = Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n");
    const view = render(<Diff before={lines} after={`${lines}\nnew`} />);
    await userEvent.click(screen.getByRole("button", { name: /unchanged/ }));
    expect(screen.queryByRole("button", { name: /unchanged/ })).toBeNull();
    view.rerender(<Diff before={lines} after={`${lines}\nnewer`} />);
    expect(screen.getByRole("button", { name: /unchanged/ })).toBeTruthy();
  });
});

describe("DocumentDiff", () => {
  it("shows new and old words on the page, and folds the rest", async () => {
    const page = (day: string) => `# Trip\n\nOne.\n\nTwo.\n\nLeave on ${day} at noon.`;
    const { container } = render(
      <DocumentDiff
        aria-label="What changed"
        before={fromMarkdown(page("Friday"))}
        after={fromMarkdown(page("Sunday"))}
      />,
    );
    expect(screen.getByRole("group", { name: "What changed" })).toBeTruthy();
    expect(container.querySelector("del")?.textContent).toBe("Friday");
    expect(container.querySelector("ins")?.textContent).toBe("Sunday");
    expect(container.textContent).not.toContain("Trip");
    await userEvent.click(screen.getByRole("button", { name: "3 unchanged" }));
    expect(container.textContent).toContain("Trip");
  });
  it("shows the address of an image from the web when it can't load it", () => {
    const image = fromMarkdown("![Map](https://example.com/map.png)");
    const { container } = render(
      <DocumentDiff
        aria-label="What changed"
        before={null}
        after={image}
        allowsWebImages={false}
      />,
    );
    expect(container.querySelector("img")?.getAttribute("src")).toBeNull();
    expect(screen.getByText("https://example.com/map.png")).toBeTruthy();
  });
});

describe("Markdown", () => {
  it("shows headings, lists, tables and code", () => {
    render(
      <Markdown>
        {
          "# Plan\n\nSome **bold *and slanted*** words.\n\n1. One\n2. Two\n   - Inside\n\n- [x] Done\n- [ ] Open\n\n| A | B |\n|---|:-:|\n| 1 | `x` |\n\n```ts\nconst a = 1;\n```"
        }
      </Markdown>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Plan" })).toBeTruthy();
    expect(screen.getByText("and slanted").closest("strong")).toBeTruthy();
    expect(screen.getByText("Inside").closest("ol")).toBeTruthy();
    expect(
      screen.getAllByRole<HTMLInputElement>("checkbox").map((box) => box.checked),
    ).toEqual([true, false]);
    expect(screen.getAllByRole("cell").map((c) => c.textContent)).toEqual(["1", "x"]);
    expect(screen.getByRole("region").textContent).toBe("const a = 1;\n");
  });
  it("never runs HTML, loads images or keeps unsafe links", () => {
    const { container } = render(
      <Markdown>
        {
          "<img src=x onerror=alert(1)>\n\n![pic](https://evil.example/a.png)\n\n[a](javascript:alert(1)) [b](//evil.example) [c](/\\evil.example) [d](data:text/html,x)"
        }
      </Markdown>,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(
      [...container.querySelectorAll("a")].map((a) => a.getAttribute("href")),
    ).toEqual(["https://evil.example/a.png"]);
    expect(container.textContent).toContain("<img src=x");
  });
  it("shows text that is still being written, whatever is missing", () => {
    const text =
      "## Two\n\nSome **bold** and `code` [link](https://a.b/c_(d)).\n\n- one\n  - two\n\n> quote\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n```js\nlet a = `x`;\n```\n\nEnd_of_line snake_case_word 2 * 3 * 4";
    for (let i = 0; i <= text.length; i++)
      expect(() => readMarkdown(text.slice(0, i))).not.toThrow();
    expect(readMarkdown("```js\nlet a")).toEqual([
      { type: "code", language: "js", code: "let a" },
    ]);
    expect(readMarkdown("a_b_c 2 * 3 * 4")).toEqual([
      { type: "paragraph", children: [{ type: "text", text: "a_b_c 2 * 3 * 4" }] },
    ]);
  });
  it("stays quick on text made to be slow", () => {
    const start = performance.now();
    for (const bit of ["**", "*a", "[", "`", "_", "[a](", "~~", "==a", "> ", "- ", "\\"])
      readMarkdown(bit.repeat(4000));
    expect(performance.now() - start).toBeLessThan(3000);
  });
  it("keeps line breaks people typed, when asked", () => {
    const { container, rerender } = render(<Markdown>{"a\nb"}</Markdown>);
    expect(container.querySelector("br")).toBeNull();
    rerender(<Markdown isMultiline>{"a\nb"}</Markdown>);
    expect(container.querySelector("br")).toBeTruthy();
  });
});

describe("HtmlContent", () => {
  const show = (html: string, allowsWebImages?: boolean) => {
    render(
      <HtmlContent aria-label="Message" html={html} allowsWebImages={allowsWebImages} />,
    );
    const frame = screen.getByTitle<HTMLIFrameElement>("Message");
    const inside = new DOMParser().parseFromString(frame.srcdoc, "text/html");
    return { frame, inside };
  };

  it("keeps scripts, forms and other pages out", () => {
    const { frame, inside } = show(
      `<meta http-equiv="refresh" content="0;url=https://a.test"><base href="https://a.test"><style>p{color:red}</style>
       <p onclick="x()">Hi</p><script>x()</script><iframe src="https://a.test"></iframe><svg><script>x()</script></svg>
       <form action="https://a.test"><button formaction="https://a.test">Go</button></form>
       <a href="javascript:x()">Bad</a><a href="https://a.test" target="_top" ping="https://a.test">Good</a>`,
    );
    expect(frame.getAttribute("sandbox")).not.toMatch(/scripts|forms|top-navigation/);
    expect(inside.querySelectorAll("script, iframe")).toHaveLength(0);
    expect(inside.querySelectorAll("meta[http-equiv]")).toHaveLength(1);
    expect(inside.querySelector("base")?.getAttribute("href")).toBeNull();
    expect(
      inside.querySelector("[onclick], [action], [formaction], [ping], body [target]"),
    ).toBeNull();
    const [bad, good] = inside.querySelectorAll("a");
    expect(bad!.hasAttribute("href")).toBe(false);
    expect(good!.getAttribute("href")).toBe("https://a.test");
    expect(inside.head.innerHTML).toContain("p{color:red}");
  });
  it("loads pictures from the web only when it may", () => {
    const html = `<img src="https://a.test/1.png" alt="One"><img src="data:image/png;base64,AA"><img src="cid:x">`;
    expect(hasWebImages(html)).toBe(true);
    expect(hasWebImages(`<td background='//a.test/1.png'>`)).toBe(true);
    expect(hasWebImages(`<p style="background: url(&quot;https://a.test&quot;)">`)).toBe(
      true,
    );
    expect(hasWebImages(`<a href="https://a.test">https://a.test</a>`)).toBe(false);
    const sources = (page: Document) =>
      [...page.images].map((image) => image.getAttribute("src"));
    const blocked = show(html);
    expect(sources(blocked.inside)).toEqual([null, "data:image/png;base64,AA", null]);
    expect(blocked.frame.srcdoc).toContain("img-src data:;");
    cleanup();
    const allowed = show(html, true);
    expect(sources(allowed.inside)[0]).toBe("https://a.test/1.png");
    expect(allowed.frame.srcdoc).toContain("img-src data: https: http:;");
  });
});

describe("Chat", () => {
  it("shows pictures in a message", () => {
    render(<ChatMessage title="Sam" images={[{ src: "/a.png", alt: "Picture" }]} />);
    const picture = screen.getByRole("img", { name: "Picture" });
    expect(picture.closest("a")?.getAttribute("href")).toBe("/a.png");
  });
  it("sends with Enter, starts a line with Shift+Enter and empties", async () => {
    const onSubmit = vi.fn();
    render(
      <Chat
        aria-label="Claude"
        footer={<ChatInput aria-label="Message" onSubmit={onSubmit} />}
      >
        <ChatMessage title="Claude">Hi</ChatMessage>
      </Chat>,
    );
    expect(
      within(screen.getByRole("log", { name: "Claude" })).getByText("Hi"),
    ).toBeTruthy();
    const box = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" });
    await userEvent.type(box, " {Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.type(box, "a{Shift>}{Enter}{/Shift}b{Enter}");
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith("a\nb");
    expect(box.value).toBe("");
  });
  it("gives the text back when sending fails, and stops an answer", async () => {
    const report = vi.fn();
    vi.stubGlobal("reportError", report);
    const onStop = vi.fn();
    const props = { "aria-label": "Message", onStop };
    const { rerender } = render(
      <ChatInput {...props} onSubmit={() => Promise.reject(new Error("offline"))} />,
    );
    const box = screen.getByRole<HTMLTextAreaElement>("textbox");
    await userEvent.type(box, "hello{Enter}");
    await vi.waitFor(() => expect(box.value).toBe("hello"));
    expect(report).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
    rerender(<ChatInput {...props} isPending onSubmit={() => undefined} />);
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledOnce();
  });
  it("waits for a yes, with what would change in view", async () => {
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    const { rerender } = render(
      <ChatStep title="Change a.ts?" onApprove={onApprove} onDeny={onDeny} denyLabel="No">
        The change
      </ChatStep>,
    );
    const step = screen.getByRole("button", { name: "Change a.ts?" });
    expect(step.getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "Allow" }));
    await userEvent.click(screen.getByRole("button", { name: "No" }));
    expect([onApprove, onDeny].map((f) => f.mock.calls.length)).toEqual([1, 1]);
    rerender(<ChatStep title="Changed a.ts" tone="danger" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
