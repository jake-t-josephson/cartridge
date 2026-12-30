// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
// @ts-expect-error a plain script without types
import { readExamples } from "../agent/examples.mjs";
import { files, run } from "./utils/test-examples";
import { giveSizes } from "./utils/test-sizes";
import * as cartridge from "./index";

const NAMED = [
  "button",
  "checkbox",
  "combobox",
  "dialog",
  "grid",
  "img",
  "link",
  "listbox",
  "menu",
  "meter",
  "progressbar",
  "radiogroup",
  "searchbox",
  "slider",
  "spinbutton",
  "switch",
  "tab",
  "textbox",
  "toolbar",
  "tree",
  "treegrid",
];

const nameless = () =>
  NAMED.flatMap((role) =>
    screen.queryAllByRole(role, { name: "" }).map((e) => e.outerHTML.slice(0, 200)),
  );

beforeAll(() => giveSizes());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("every example", () => {
  it.each(files.map(({ name, code }) => [name, code]))("%s", (_name, code) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(run(code).example!);
    expect([...error.mock.calls, ...warn.mock.calls].map((c) => c.join(" "))).toEqual([]);
    expect(nameless()).toEqual([]);
  });
});

describe("every page example", () => {
  const pages = readExamples() as { name: string; description: string; code: string }[];
  it.each(pages.map(({ name, code }) => [name, code]))("%s", (_name, code) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const Page = run(code).default!;
    render(<Page />);
    expect(error.mock.calls.map((c) => c.join(" "))).toEqual([]);
    expect(nameless()).toEqual([]);
    const titles = screen
      .getAllByRole("heading", { level: 1 })
      .filter((title) => !title.closest(".ct-title-bar"));
    expect(titles).toHaveLength(1);
  });
  it("says what each one shows", () => {
    expect(pages.filter(({ description }) => !description.endsWith("."))).toEqual([]);
  });
});

it("notices a control without a name", () => {
  render(
    <>
      <button type="button" />
      <cartridge.TextField />
      <cartridge.TextField label="City" />
    </>,
  );
  expect(nameless()).toHaveLength(2);
});
