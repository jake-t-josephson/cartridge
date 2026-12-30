export type TokenKind = "comment" | "string" | "keyword" | "tag" | "prop" | "number";

export interface Token {
  text: string;
  kind?: TokenKind;
}

const words = (list: string) => `\\b(?:${list.split(" ").join("|")})\\b`;

const DOUBLE = String.raw`"(?:\\.|[^"\\\n])*"`;
const SINGLE = String.raw`'(?:\\.|[^'\\\n])*'`;
const NUMBER = String.raw`(?<![\w.#-])-?\d[\d_]*(?:\.\d+)?(?:[a-z%]+)?\b`;
const SLASHES = String.raw`\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))`;
const HASH = String.raw`(?<![^\s])#[^\n]*`;

type Rules = Partial<Record<TokenKind, string>>;

const SCRIPT: Rules = {
  comment: SLASHES,
  string: `${DOUBLE}|${SINGLE}|${String.raw`\`(?:\\.|[^\`\\])*(?:\`|(?![\s\S]))`}`,
  keyword: words(
    "abstract any as async await boolean break case catch class const continue default delete do else enum export extends false finally for from function if implements import in instanceof interface keyof let new null number of private public readonly return satisfies static string super switch this throw true try type typeof undefined unknown var void while yield",
  ),
  tag: String.raw`(?<![\w)\]])<\/?[A-Za-z][\w.]*|\/>`,
  number: NUMBER,
};

const LANGUAGES: Record<string, Rules> = {
  ts: SCRIPT,
  json: {
    prop: String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`,
    string: DOUBLE,
    keyword: words("true false null"),
    number: NUMBER,
  },
  css: {
    comment: String.raw`\/\*[\s\S]*?(?:\*\/|(?![\s\S]))`,
    string: `${DOUBLE}|${SINGLE}`,
    keyword: String.raw`@[\w-]+|!important`,
    prop: String.raw`(?<=[{;]\s{0,99})[\w-]+(?=\s*:)`,
    number: String.raw`#[\da-fA-F]{3,8}\b|${NUMBER}`,
  },
  sql: {
    comment: String.raw`--[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))`,
    string: SINGLE,
    keyword: words(
      "add all alter and as asc begin between by case check commit constraint create default delete desc distinct drop else end exists false foreign from function grant group having if in index insert into is join key left like limit not null offset on or order policy primary references returning returns revoke right rollback select set table then to trigger true union unique update using values view when where with",
    ),
    number: NUMBER,
  },
  python: {
    comment: HASH,
    string: `"""[\\s\\S]*?(?:"""|(?![\\s\\S]))|${DOUBLE}|${SINGLE}`,
    keyword: words(
      "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return self True try while with yield",
    ),
    number: NUMBER,
  },
  shell: {
    comment: HASH,
    string: `${DOUBLE}|${SINGLE}`,
    keyword: words(
      "case do done echo elif else esac exit export fi for function if in local return then until while",
    ),
    prop: String.raw`\$\{?\w+\}?|(?<=\s)--?[a-zA-Z][\w-]*`,
  },
  yaml: {
    comment: HASH,
    prop: String.raw`(?<=^[ \t]*(?:- +)?)[\w.-]+(?=:(?:\s|$))`,
    string: `${DOUBLE}|${SINGLE}`,
    keyword: words("true false null"),
    number: NUMBER,
  },
  html: {
    comment: String.raw`<!--[\s\S]*?(?:-->|(?![\s\S]))`,
    tag: String.raw`<\/?[A-Za-z][\w-]*|\/?>`,
    string: `(?<==)(?:${DOUBLE}|${SINGLE})`,
    prop: String.raw`(?<=\s)[\w:-]+(?==)`,
  },
};

const NAMES: Record<string, string> = {
  tsx: "ts",
  js: "ts",
  jsx: "ts",
  mjs: "ts",
  cjs: "ts",
  mts: "ts",
  typescript: "ts",
  javascript: "ts",
  jsonc: "json",
  scss: "css",
  less: "css",
  postgres: "sql",
  py: "python",
  sh: "shell",
  bash: "shell",
  zsh: "shell",
  yml: "yaml",
  xml: "html",
  svg: "html",
};

const ready = new Map<string, { find: RegExp; kinds: TokenKind[] }>();

function finderFor(language: string) {
  const name = language.toLowerCase();
  const id = NAMES[name] ?? name;
  const rules = Object.hasOwn(LANGUAGES, id) ? LANGUAGES[id] : undefined;
  if (!rules) return;
  const found = ready.get(id);
  if (found) return found;
  const kinds = Object.keys(rules) as TokenKind[];
  const parts = kinds.map((kind) => `(${rules[kind]})`).join("|");
  const finder = { find: new RegExp(parts, id === "sql" ? "gim" : "gm"), kinds };
  ready.set(id, finder);
  return finder;
}

/** The language a file is in, from the end of its name. */
export const languageOf = (file: string): string | undefined =>
  /\.([a-z]+)$/i.exec(file)?.[1]?.toLowerCase();

/** Each line of the code, cut into parts that have a colour. */
export function highlight(code: string, language = ""): Token[][] {
  const lines: Token[][] = [[]];
  const add = (text: string, kind?: TokenKind) =>
    text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines.at(-1)!.push({ text: part, kind });
    });
  const finder = finderFor(language);
  let end = 0;
  if (finder)
    for (const match of code.matchAll(finder.find)) {
      add(code.slice(end, match.index));
      const which = match.slice(1).findIndex((group) => group !== undefined);
      add(match[0], finder.kinds[which]);
      end = match.index + match[0].length;
    }
  add(code.slice(end));
  return lines;
}
