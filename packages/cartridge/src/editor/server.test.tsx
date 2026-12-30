import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { Canvas } from "../canvas";
import { DocumentDiff, Editor, fromMarkdown } from "./index";

it("renders an empty editor and canvas on a server, with their own props", () => {
  const all = { id: "mine", className: "own", "data-x": "1" };
  const page = fromMarkdown("# Trip");
  for (const [name, html] of [
    [
      "ct-editor",
      renderToString(<Editor aria-label="Page" {...all} defaultValue={page} />),
    ],
    ["ct-editor", renderToString(<Editor aria-label="Page" {...all} isPlain />)],
    ["ct-canvas", renderToString(<Canvas aria-label="Plan" {...all} />)],
  ] as const) {
    expect(html).toContain(`class="${name} own"`);
    expect(html).toContain('id="mine"');
    expect(html).toContain('data-x="1"');
  }
});

it("renders a page's changes on a server", () => {
  const html = renderToString(
    <DocumentDiff aria-label="What changed" before={null} after={fromMarkdown("Hi")} />,
  );
  expect(html).toContain('aria-label="What changed"');
});
