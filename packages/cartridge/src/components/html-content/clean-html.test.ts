// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { pageOf } from "./clean-html";

describe("pageOf", () => {
  it("is empty for a page made only of frames", () => {
    const page = pageOf('<frameset><frame src="https://a.test"></frameset>', "M", false);
    expect(page).toContain("<body></body>");
    expect(page).not.toContain("a.test");
  });
  it("takes out heights that follow the frame, so it can't grow forever", () => {
    const page = pageOf(
      '<style>.a{min-height:100vh;margin:2vw}</style><p style="height: 50.5dvh; width: 100vw">Hi</p>',
      "M",
      false,
    );
    expect(page).toContain(".a{min-height:auto;margin:2vw}");
    expect(page).toContain("height: auto; width: 100vw");
  });
});
