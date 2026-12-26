import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { Button } from ".";

describe("Button", () => {
  it("is a button, or a link with href", () => {
    expect(renderToString(<Button>Save</Button>)).toMatch(/^<button/);
    expect(renderToString(<Button href="/henge">Open</Button>)).toMatch(
      /^<a[^>]*href="\/henge"/,
    );
  });
  it("needs a label when it is only an icon, and can't be a pending link", () => {
    // @ts-expect-error no aria-label
    const unnamed = <Button isIconOnly>✕</Button>;
    const pending = (
      // @ts-expect-error links can't be pending
      <Button href="/henge" isPending>
        Open
      </Button>
    );
    expect([unnamed, pending]).toHaveLength(2);
    expect(
      renderToString(
        <Button isIconOnly aria-label="Close">
          ✕
        </Button>,
      ),
    ).toContain("data-icon-only");
  });
});
