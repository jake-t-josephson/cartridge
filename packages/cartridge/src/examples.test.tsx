// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import * as jsx from "react/jsx-runtime";
import type { ReactElement } from "react";
import ts from "typescript";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
// @ts-expect-error a plain script without types
import * as guide from "../scripts/guide.mjs";
import { giveSizes } from "./utils/test-sizes";
import * as cartridge from "./index";
import * as canvas from "./canvas";
import * as charts from "./charts";
import * as editor from "./editor";

const src = `${guide.root as string}/src`;
const modules: Record<string, unknown> = {
  [`${src}/index`]: cartridge,
  [`${src}/canvas/index`]: canvas,
  [`${src}/charts/index`]: charts,
  [`${src}/editor/index`]: editor,
  "react/jsx-runtime": jsx,
};

const files = guide.exampleFiles(guide.readComponents()) as {
  name: string;
  code: string;
}[];

function exampleOf(code: string) {
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports: { example?: ReactElement } = {};
  const load = (name: string) => {
    const found = modules[name];
    if (!found) throw new Error(`The example imports ${name}`);
    return found;
  };
  new Function("exports", "require", outputText)(exports, load);
  return exports.example!;
}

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
    render(exampleOf(code));
    expect([...error.mock.calls, ...warn.mock.calls].map((c) => c.join(" "))).toEqual([]);
    expect(nameless()).toEqual([]);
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
