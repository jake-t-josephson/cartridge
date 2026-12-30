// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import * as jsx from "react/jsx-runtime";
import type { ReactElement } from "react";
import * as react from "react";
import * as dates from "@internationalized/date";
import * as icons from "lucide-react";
import ts from "typescript";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
// @ts-expect-error a plain script without types
import * as guide from "../scripts/guide.mjs";
// @ts-expect-error a plain script without types
import { readExamples } from "../agent/examples.mjs";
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
  "@longplay/cartridge": cartridge,
  "@longplay/cartridge/charts": charts,
  "@longplay/cartridge/editor": editor,
  "@internationalized/date": dates,
  "lucide-react": icons,
  react,
  "react/jsx-runtime": jsx,
};

const files = guide.exampleFiles(guide.readComponents()) as {
  name: string;
  code: string;
}[];

function run(code: string) {
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports: { example?: ReactElement; default?: () => ReactElement } = {};
  const load = (name: string) => {
    const found = modules[name];
    if (!found) throw new Error(`The example imports ${name}`);
    return found;
  };
  new Function("exports", "require", outputText)(exports, load);
  return exports;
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
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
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
