export type Inline =
  | { type: "text" | "code"; text: string }
  | { type: "break" }
  | { type: "strong" | "em" | "del" | "mark"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export interface ListItem {
  isDone?: boolean;
  children: Block[];
}

export type Block =
  | { type: "paragraph"; children: Inline[] }
  | { type: "heading"; level: number; children: Inline[] }
  | { type: "code"; language?: string; code: string }
  | { type: "quote"; children: Block[] }
  | { type: "list"; start?: number; items: ListItem[] }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] }
  | { type: "divider" };

const DEEPEST = 12;
const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?![/\\])|#)/i;

const INLINE = new RegExp(
  [
    String.raw`\\(?<escaped>[!-/:-@[-\`{-~])`,
    String.raw`(?<ticks>\`+)(?<code>[^\`]|[^\`][\s\S]*?[^\`])\k<ticks>(?!\`)`,
    String.raw`!?\[(?<label>(?:\\.|[^[\]\\]|\[[^[\]]*\])*)\]\(<?(?<href>[^\s()<>]*(?:\([^\s()]*\)[^\s()<>]*)*)>?(?:\s+"[^"]*")?\)`,
    String.raw`<?(?<url>https?:\/\/[^\s<>]*[^\s<>.,:;"')\]!?*_])>?`,
    String.raw`\*\*(?<strong>(?=\S)(?:\\.|[^\\])*?\S)\*\*(?!\*)`,
    String.raw`(?<!\w)__(?<strong2>(?=\S)[^\n]*?\S)__(?!\w)`,
    String.raw`\*(?<em>(?![\s*])(?:\\.|\*\*[^*]+\*\*|[^*\\])*?)(?<!\s)\*(?!\*)`,
    String.raw`(?<!\w)_(?<em2>(?![\s_])[^_]*?)(?<!\s)_(?!\w)`,
    String.raw`~~(?<del>(?=\S)[^~]*?\S)~~`,
    String.raw`==(?<mark>(?=\S)[^=]*?\S)==`,
    String.raw`(?<hard> {2,}|\\)?\n`,
  ].join("|"),
  "g",
);

export function readInline(text: string, isMultiline: boolean, depth = 0): Inline[] {
  const out: Inline[] = [];
  const say = (words: string) => {
    if (!words) return;
    const last = out.at(-1);
    if (last?.type === "text") last.text += words;
    else out.push({ type: "text", text: words });
  };
  if (depth > DEEPEST) return [{ type: "text", text }];
  const inside = (words: string) => readInline(words, isMultiline, depth + 1);
  let end = 0;
  for (const match of text.matchAll(INLINE)) {
    say(text.slice(end, match.index));
    end = match.index + match[0].length;
    const g = match.groups!;
    if (g.escaped !== undefined) say(g.escaped);
    else if (g.code !== undefined)
      out.push({ type: "code", text: g.code.replace(/^ (.*[^ ].*) $/, "$1") });
    else if (g.label !== undefined) {
      const children = inside(g.label || g.href!);
      if (SAFE_LINK.test(g.href!)) out.push({ type: "link", href: g.href!, children });
      else out.push(...children);
    } else if (g.url !== undefined)
      out.push({
        type: "link",
        href: g.url,
        children: [{ type: "text", text: g.url }],
      });
    else if (g.strong ?? g.strong2)
      out.push({ type: "strong", children: inside((g.strong ?? g.strong2)!) });
    else if (g.em ?? g.em2) out.push({ type: "em", children: inside((g.em ?? g.em2)!) });
    else if (g.del) out.push({ type: "del", children: inside(g.del) });
    else if (g.mark) out.push({ type: "mark", children: inside(g.mark) });
    else if (match[0].endsWith("\n")) {
      if (g.hard || isMultiline) out.push({ type: "break" });
      else say("\n");
    } else say(match[0]);
  }
  say(text.slice(end));
  return out;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([\w+#-]*)[^`]*$/;
const HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
const DIVIDER = /^ {0,3}([-*_])(?: *\1){2,}\s*$/;
const QUOTE = /^ {0,3}> ?/;
const ITEM = /^( *)([-*+]|\d{1,9}[.)])( +|$)(.*)$/;
const TASK = /^\[([ xX])\]\s+/;
const TABLE_LINE = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

const isBlank = (line: string | undefined) => line === undefined || !line.trim();
const indentOf = (line: string) => line.length - line.trimStart().length;

const cellsOf = (line: string) =>
  line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replaceAll("\\|", "|"));

const startsTable = (lines: string[], i: number) =>
  lines[i]!.includes("|") &&
  lines[i + 1]?.includes("|") === true &&
  TABLE_LINE.test(lines[i + 1]!);

const startsBlock = (lines: string[], i: number) => {
  const line = lines[i]!;
  return (
    isBlank(line) ||
    FENCE.test(line) ||
    HEADING.test(line) ||
    DIVIDER.test(line) ||
    QUOTE.test(line) ||
    ITEM.test(line) ||
    startsTable(lines, i)
  );
};

function readLines(lines: string[], isMultiline: boolean, depth: number): Block[] {
  const blocks: Block[] = [];
  const words = (text: string) => readInline(text, isMultiline);
  if (depth > DEEPEST)
    return [{ type: "paragraph", children: [{ type: "text", text: lines.join("\n") }] }];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (isBlank(line)) {
      i++;
      continue;
    }
    const fence = FENCE.exec(line);
    if (fence) {
      const closes = new RegExp(`^ {0,3}${fence[1]![0]}{${fence[1]!.length},}\\s*$`);
      const start = ++i;
      while (i < lines.length && !closes.test(lines[i]!)) i++;
      const code = lines.slice(start, i).join("\n");
      blocks.push({ type: "code", language: fence[2] || undefined, code });
      i++;
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      const level = heading[1]!.length;
      blocks.push({ type: "heading", level, children: words(heading[2] ?? "") });
      i++;
      continue;
    }
    if (DIVIDER.test(line)) {
      blocks.push({ type: "divider" });
      i++;
      continue;
    }
    if (QUOTE.test(line)) {
      const start = i;
      while (i < lines.length && QUOTE.test(lines[i]!)) i++;
      const inside = lines.slice(start, i).map((l) => l.replace(QUOTE, ""));
      blocks.push({ type: "quote", children: readLines(inside, isMultiline, depth + 1) });
      continue;
    }
    if (startsTable(lines, i)) {
      const head = cellsOf(line);
      const start = (i += 2);
      while (i < lines.length && lines[i]!.includes("|")) i++;
      const rows = lines.slice(start, i).map((l) => {
        const cells = cellsOf(l);
        return head.map((_, at) => words(cells[at] ?? ""));
      });
      blocks.push({ type: "table", head: head.map(words), rows });
      continue;
    }
    const first = ITEM.exec(line);
    if (first) {
      const isNumbered = /\d/.test(first[2]!);
      const margin = first[1]!.length;
      const items: ListItem[] = [];
      while (i < lines.length) {
        const item = ITEM.exec(lines[i]!);
        if (!item || DIVIDER.test(lines[i]!) || item[1]!.length > margin + 3) break;
        if (/\d/.test(item[2]!) !== isNumbered || item[1]!.length < margin) break;
        const inset = item[1]!.length + item[2]!.length + 1;
        const task = TASK.exec(item[4]!);
        const own = [task ? item[4]!.slice(task[0].length) : item[4]!];
        i++;
        while (i < lines.length) {
          const next = lines[i]!;
          if (isBlank(next)) {
            let after = i;
            while (after < lines.length && isBlank(lines[after])) after++;
            if (after === lines.length || indentOf(lines[after]!) <= item[1]!.length)
              break;
            own.push("");
          } else if (indentOf(next) > item[1]!.length)
            own.push(next.slice(Math.min(indentOf(next), inset)));
          else if (!startsBlock(lines, i)) own.push(next);
          else break;
          i++;
        }
        items.push({
          isDone: task ? task[1] !== " " : undefined,
          children: readLines(own, isMultiline, depth + 1),
        });
        let next = i;
        while (next < lines.length && isBlank(lines[next])) next++;
        if (next < lines.length && ITEM.test(lines[next]!)) i = next;
      }
      blocks.push({
        type: "list",
        start: isNumbered ? parseInt(first[2]!, 10) : undefined,
        items,
      });
      continue;
    }
    const start = i++;
    while (i < lines.length && !startsBlock(lines, i)) i++;
    const text = lines
      .slice(start, i)
      .map((l) => l.trimStart())
      .join("\n");
    blocks.push({ type: "paragraph", children: words(text.trimEnd()) });
  }
  return blocks;
}

/** Reads Markdown, also while it is still being written. HTML in it stays text. */
export const readMarkdown = (text: string, isMultiline = false): Block[] =>
  readLines(
    text.replaceAll("\r\n", "\n").replaceAll("\t", "    ").split("\n"),
    isMultiline,
    0,
  );
