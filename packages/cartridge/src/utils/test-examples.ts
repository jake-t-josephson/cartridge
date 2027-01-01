import * as jsx from "react/jsx-runtime";
import type { ReactElement } from "react";
import * as react from "react";
import * as dates from "@internationalized/date";
import * as icons from "lucide-react";
import ts from "typescript";
// @ts-expect-error a plain script without types
import * as guide from "../../scripts/guide.mjs";
import * as cartridge from "../index";
import * as canvas from "../canvas";
import * as charts from "../charts";
import * as editor from "../editor";
import * as screen from "../screen";

const src = `${guide.root as string}/src`;
const modules: Record<string, unknown> = {
  [`${src}/index`]: cartridge,
  [`${src}/canvas/index`]: canvas,
  [`${src}/charts/index`]: charts,
  [`${src}/editor/index`]: editor,
  [`${src}/screen/index`]: screen,
  "@longplay/cartridge": cartridge,
  "@longplay/cartridge/charts": charts,
  "@longplay/cartridge/editor": editor,
  "@longplay/cartridge/screen": screen,
  "@internationalized/date": dates,
  "lucide-react": icons,
  react,
  "react/jsx-runtime": jsx,
};

/** Every example in the guide, as a file. */
export const files = guide.exampleFiles(guide.readComponents()) as {
  name: string;
  code: string;
}[];

type ChangeProps = (type: unknown, props: object) => object;

function changed(change: ChangeProps) {
  const make =
    (original: typeof jsx.jsx): typeof jsx.jsx =>
    (type, props, key) =>
      original(type, change(type, props as object), key);
  return { ...jsx, jsx: make(jsx.jsx), jsxs: make(jsx.jsxs) };
}

/** Runs an example and gives back what it exports. `change` gets every element, to try other props. */
export function run(code: string, change?: ChangeProps) {
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports: { example?: ReactElement; default?: () => ReactElement } = {};
  const load = (name: string) => {
    const found =
      name === "react/jsx-runtime" && change ? changed(change) : modules[name];
    if (!found) throw new Error(`The example imports ${name}`);
    return found;
  };
  new Function("exports", "require", outputText)(exports, load);
  return exports;
}
