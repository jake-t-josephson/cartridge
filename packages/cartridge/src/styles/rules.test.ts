import { describe, expect, it } from "vitest";

// @ts-expect-error a plain script without types
import { root } from "../../scripts/guide.mjs";
import ts from "typescript";

const files = Object.fromEntries(
  ts.sys
    .readDirectory(`${root as string}/src`, [".css"])
    .map((file) => [file, ts.sys.readFile(file) ?? ""]),
);
const sheets = Object.entries(files).map(([file, code]) => ({
  file: file.split("/").at(-1)!,
  code: code.replace(/\/\*[\s\S]*?\*\//g, ""),
}));
const components = sheets.filter(
  ({ file }) =>
    !["tokens.css", "cartridges.css", "base.css", "index.css", "fonts.css"].includes(
      file,
    ),
);
const lines = (match: RegExp, list = components) =>
  list.flatMap(({ file, code }) =>
    code
      .split("\n")
      .filter((line) => match.test(line))
      .map((line) => `${file}: ${line.trim()}`),
  );

describe("base styles", () => {
  it("gives the page behind an app its cartridge too", () => {
    const { code } = sheets.find(({ file }) => file === "cartridges.css")!;
    const names = new Set(
      [...code.matchAll(/^\[data-cartridge="(\w+)"\]/gm)].map(([, name]) => name),
    );
    expect(names.size).toBeGreaterThan(1);
    for (const name of names)
      expect(code).toContain(`:root:has([data-ct-root][data-cartridge="${name}"])`);
  });
  const base = sheets.find(({ file }) => file === "base.css")!.code;
  it("reset what browsers style themselves, so apps need no reset of their own", () => {
    for (const part of [
      "h1, h2, h3, h4, h5, h6",
      "a",
      "ol, ul, menu",
      "hr",
      "table",
      "button, input, select, optgroup, textarea",
      "textarea",
    ])
      expect(base, part).toContain(`:where(${part})`);
    expect(base).toMatch(/:where\(\*\),[^{]*\{[^}]*border: 0 solid;/);
  });
  it("never win over a component or an app", () => {
    const strong = base
      .split("}")
      .flatMap((block) => block.split("{").slice(-2, -1))
      .filter((selector) => !selector.trim().startsWith("@"))
      .flatMap((selector) => selector.trim().split(/,\s*\n/))
      .map((selector) => selector.trim())
      .filter((s) => s && !/^(@|:where\()/.test(s) && !/^(from|to|\d)/.test(s));
    expect(strong).toEqual([]);
  });
});

describe("component styles", () => {
  it("has files to read", () => {
    expect(components.length).toBeGreaterThan(50);
    expect(components.filter(({ code }) => code.length < 20)).toEqual([]);
  });

  it("uses tokens for colours", () => {
    const onPurpose = [
      "html-content.css: background-color: #fff;",
      "side-panel.css: box-shadow: -8px 0 24px rgb(0 0 0 / 0.16);",
    ];
    expect(
      lines(/#[0-9a-f]{3,8}\b(?![\w-]*\s*\{)|\b(rgb|hsl|oklch)a?\((?!from)/i).filter(
        (line) => !onPurpose.includes(line),
      ),
    ).toEqual([]);
  });
  it("follows the reading direction", () => {
    expect(
      lines(
        /(^|[\s;{])((margin|padding|border)-(left|right)|left|right|border-(top|bottom)-(left|right)-radius)\s*:|text-align:\s*(left|right)|float:\s*(left|right)/,
      ).filter(
        (line) =>
          !/^dialog\.css: (left|right): 0;|left: var\(--ct-x|^slider\.css: left: 50%/.test(
            line,
          ),
      ),
    ).toEqual([]);
  });
  it("stops what moves forever when people ask for less motion", () => {
    expect(
      components
        .filter(({ code }) => /animation[^;]*\binfinite\b/.test(code))
        .filter(({ code }) => !/prefers-reduced-motion: reduce/.test(code))
        .map(({ file }) => file),
    ).toEqual([]);
  });
  it("times every other movement with a token, so it can stop", () => {
    expect(
      lines(/(transition|animation)[\w-]*:[^;]*\b[\d.]+m?s\b/).filter(
        (line) => !/infinite|^chat\.css: animation-delay|^spinner\.css/.test(line),
      ),
    ).toEqual([]);
  });
  it("needs no force", () => {
    expect(lines(/!important/)).toEqual([]);
    expect(lines(/(^|[\s,>+~])#[a-z][\w-]*\s*[,{]/i)).toEqual([]);
  });
  it("stays in its layer", () => {
    expect(
      components
        .filter(({ code }) => code.trim() && !/@layer cartridge\./.test(code))
        .map(({ file }) => file),
    ).toEqual([]);
  });
});
