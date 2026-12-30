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

describe("component styles", () => {
  it("has files to read", () => {
    expect(components.length).toBeGreaterThan(50);
    expect(components.filter(({ code }) => code.length < 20)).toEqual([]);
  });

  it("uses tokens for colours", () => {
    expect(
      lines(/#[0-9a-f]{3,8}\b(?![\w-]*\s*\{)|\b(rgb|hsl|oklch)a?\((?!from)/i),
    ).toEqual([]);
  });
  it("follows the reading direction", () => {
    expect(
      lines(
        /(^|[\s;{])((margin|padding|border)-(left|right)|left|right|border-(top|bottom)-(left|right)-radius)\s*:|text-align:\s*(left|right)|float:\s*(left|right)/,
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
        (line) => !line.includes("infinite"),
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
