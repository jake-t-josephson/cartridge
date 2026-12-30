// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createRef, StrictMode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
// @ts-expect-error a plain script without types
import * as guide from "../scripts/guide.mjs";
import * as canvas from "./canvas";
import * as charts from "./charts";
import * as editor from "./editor";
import * as cartridge from "./index";
import { files, run } from "./utils/test-examples";
import { giveSizes } from "./utils/test-sizes";

const all: Record<string, unknown> = { ...cartridge, ...charts, ...editor, ...canvas };
const components = (
  guide.readComponents() as {
    name: string;
    isComponent: boolean;
    props: { name: string }[];
  }[]
).filter((c) => c.isComponent);

const isTrigger = (type: unknown) =>
  type === cartridge.MenuTrigger ||
  type === cartridge.DialogTrigger ||
  type === cartridge.TooltipTrigger ||
  type === cartridge.SubmenuTrigger;

beforeAll(() => giveSizes());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("every component", () => {
  const withElement = components.filter((c) =>
    c.props.some((p) => p.name === "className"),
  );
  it.each(withElement.map((c) => [c.name]))(
    "%s passes on what it doesn't know, and joins your class with its own",
    (name) => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const own = components.find((c) => c.name === name)!;
      const ref = createRef<unknown>();
      const extra = {
        className: "mine",
        "data-mine": "yes",
        ...(own.props.some((p) => p.name === "isOpen") && { isOpen: true }),
        ...(own.props.some((p) => p.name === "ref") && { ref }),
      };
      const isUsed = files
        .filter((file) => file.code.includes(`<${name}`))
        .some(({ code }) => {
          let count = 0;
          const { example } = run(code, (type, props) => {
            if (type === all[name]) return count++ ? props : { ...props, ...extra };
            return isTrigger(type) ? { ...props, defaultOpen: true } : props;
          });
          cleanup();
          render(example!);
          for (const button of document.querySelectorAll("[aria-expanded=false]"))
            if (!document.querySelector(".mine")) fireEvent.click(button);
          return document.querySelector(".mine");
        });
      expect(isUsed, "className, in an example that uses it").toBe(true);
      const mine = [...document.querySelectorAll(".mine")];
      expect(mine[0]!.getAttribute("class")).toMatch(/\bct-/);
      expect(document.querySelector("[data-mine=yes]"), "data-*").toBeTruthy();
      if ("ref" in extra) expect(ref.current, "ref").toBeTruthy();
    },
  );
  it.each(files.map(({ name, code }) => [name, code]))(
    "%s mounts twice",
    (_name, code) => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const { unmount } = render(<StrictMode>{run(code).example!}</StrictMode>);
      unmount();
      expect(error.mock.calls.map((c) => c.join(" "))).toEqual([]);
    },
  );
});
