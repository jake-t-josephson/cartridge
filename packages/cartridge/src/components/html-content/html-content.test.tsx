import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { HtmlContent } from "./html-content";

it("renders on a server, and is filled in the browser", () => {
  const html = renderToString(<HtmlContent aria-label="Message" html="<b>Hi</b>" />);
  expect(html).toContain('title="Message"');
  expect(html).not.toContain("Hi");
});
