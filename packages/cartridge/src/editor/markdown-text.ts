import type { JSONContent } from "@tiptap/core";

const ESCAPE = "\uFDD0";
const OPENS = "\uFDD1";
const CLOSES = "\uFDDF";
const SPACE = "\uFDD2";
const RAW = "\\`*_[]~&=+<>";
const FIRST_RAW = 0xfdd3;
const HELD = /[\uFDD3-\uFDDE]/g;
const hold = (text: string) =>
  text.replace(/[\\`*_[\]~&=+<>]/g, (letter) =>
    String.fromCharCode(FIRST_RAW + RAW.indexOf(letter)),
  );

const ADDRESS = /https?:\/\/[^\s<>]*[^\s<>.,:;!?()'"*_~`\\]/g;
const ENDS_WELL = /^[.,:;!?)'"]*(?:\s|$)/;
const MARKERS = /={2,}|\+{2,}/g;
const LINE_START =
  /^([^\S\n]*)(?=#{1,6}(?:\s|$)|[-+](?:\s|$)|=+[^\S\n]*$|[ \t|:]*-[ \t|:-]*$)/gm;
const NUMBER_START = /^([^\S\n]*\d{1,9})(?=[.)](?:\s|$))/gm;

const has = (node: JSONContent, mark: string) =>
  node.marks?.some(({ type }) => type === mark) === true;
const plain = (node: JSONContent): string =>
  node.text ?? (node.content ?? []).map(plain).join("");
const escaped = (text: string) => text.replace(/./gsu, `${ESCAPE}$&`);

function holdText(node: JSONContent, isLineStart: boolean): JSONContent {
  if (has(node, "code")) return node;
  let text = node.text ?? "";
  if (has(node, "link")) text = text.replaceAll("](", `]${ESCAPE}(`);
  else
    text = text.replace(ADDRESS, (address, at: number) =>
      hold(
        ENDS_WELL.test(node.text!.slice(at + address.length)) ? address : `<${address}>`,
      ),
    );
  text = text.replace(MARKERS, escaped).replace(/^=|=$/g, `${ESCAPE}=`);
  text = text.replaceAll(ESCAPE + ESCAPE, ESCAPE);
  const lines = isLineStart ? text : `\uFFFF${text}`;
  text = lines
    .replace(LINE_START, `$1${ESCAPE}`)
    .replace(NUMBER_START, `$1${ESCAPE}`)
    .replace(/^\uFFFF/, "")
    .replaceAll(ESCAPE + ESCAPE, ESCAPE);
  return { ...node, text };
}

/** A block after the first in a list line needs an empty line, or it joins what's above it. */
export const apart = (block: string, parentType?: string | null) =>
  parentType === "listItem" || parentType === "taskItem" ? `\n${block}` : block;

/** An address as Markdown can hold it, between `<` and `>` when it has to be. */
export const addressFor = (href: string) => {
  const isPlain = /^[^\s()<>]*(?:\([^\s()<>]*\)[^\s()<>]*)*$/.test(href);
  if (isPlain) return href;
  return `<${href.replace(/[<>\n]/g, encodeURIComponent)}>`;
};

const holdLink = (node: JSONContent): JSONContent => ({
  ...node,
  marks: node.marks?.map((mark) =>
    mark.type === "link"
      ? { ...mark, attrs: { ...mark.attrs, href: addressFor(String(mark.attrs?.href)) } }
      : mark,
  ),
});

function holdWords(nodes: JSONContent[], isOneLine: boolean): JSONContent[] {
  return nodes.map((node, i) => {
    if (node.type === "hardBreak" && isOneLine) return { type: "text", text: " " };
    if (node.type !== "text") return node;
    const isLineStart = !isOneLine && (i === 0 || nodes[i - 1]!.type === "hardBreak");
    return holdLink(holdText(node, isLineStart));
  });
}

function holdCode(node: JSONContent): JSONContent {
  const ticks = [...plain(node).matchAll(/^\s*(`{3,})/gm)].map(([, run]) => run!.length);
  if (ticks.length === 0) return node;
  const more = Math.max(...ticks) - 2;
  return {
    ...node,
    attrs: {
      ...node.attrs,
      language: `${OPENS.repeat(more)}${node.attrs?.language ?? ""}`,
    },
    content: [{ type: "text", text: `${plain(node)}${CLOSES.repeat(more)}` }],
  };
}

const LISTS = ["bulletList", "orderedList", "taskList"];

/** A table cell is one line of Markdown, so each line of a list in it becomes a line of words. */
function linesOf(list: JSONContent): JSONContent[] {
  if (!LISTS.includes(list.type ?? "")) return [holdMeaning(list)];
  const first = Number(list.attrs?.start ?? 1);
  return (list.content ?? []).flatMap((item, i) => {
    const tick = item.attrs?.checked ? "- [x] " : "- [ ] ";
    const marks = { orderedList: `${first + i}. `, taskList: tick, bulletList: "- " };
    const lines = (item.content ?? []).flatMap(linesOf);
    const words = [
      { type: "text", text: marks[list.type as keyof typeof marks] },
      ...(lines[0]?.content ?? []),
    ];
    return [{ type: "paragraph", content: words }, ...lines.slice(1)];
  });
}

/** Marks what would mean something else in Markdown. `release` finishes it afterwards. */
export function holdMeaning(node: JSONContent): JSONContent {
  if (node.type === "codeBlock") return holdCode(node);
  if (!node.content) return node;
  if (node.type === "paragraph")
    return { ...node, content: holdWords(node.content, false) };
  if (node.type === "toggleTitle")
    return { ...node, content: holdWords(node.content, true) };
  if (node.type === "heading") {
    const content = holdWords(node.content, true);
    const last = content.at(-1);
    if (last?.type === "text" && !has(last, "code"))
      last.text = last.text?.replace(/(#+)(\s*)$/, `${ESCAPE}$1$2`);
    return { ...node, content };
  }
  if (node.type === "tableCell" || node.type === "tableHeader")
    return { ...node, content: node.content.flatMap(linesOf) };
  const content = node.content.map(holdMeaning);
  const [first] = content;
  if (node.type === "listItem" && first?.type === "paragraph" && !first.content?.length)
    content[0] = { ...first, content: [{ type: "text", text: SPACE }] };
  return { ...node, content };
}

export const release = (markdown: string) =>
  markdown
    .replace(
      new RegExp(`(${CLOSES}+)\\n([ >]*)\`\`\``, "g"),
      (_, more: string, inset: string) => `\n${inset}\`\`\`${"`".repeat(more.length)}`,
    )
    .replaceAll(OPENS, "`")
    .replaceAll(SPACE, "&nbsp;")
    .replace(HELD, (letter) => RAW[letter.charCodeAt(0) - FIRST_RAW]!)
    .replaceAll(`${ESCAPE}\\`, "\\")
    .replaceAll(ESCAPE, "\\");

const HOLDS_WORDS = new Set(["paragraph", "heading", "toggleTitle"]);
const HOLDS_BLOCKS = new Set([
  "doc",
  "listItem",
  "taskItem",
  "blockquote",
  "callout",
  "toggle",
  "tableCell",
  "tableHeader",
]);
const NEEDS_BLOCKS = new Set(["blockquote", "callout", "tableCell", "tableHeader"]);
const isInline = ({ type }: JSONContent) => type === "text" || type === "hardBreak";

/** Cuts a list where its nodes go from inline to not, and back. */
const runsIn = (nodes: JSONContent[]) =>
  nodes.reduce<JSONContent[][]>((runs, node) => {
    const last = runs.at(-1);
    if (last && isInline(last[0]!) && isInline(node)) last.push(node);
    else runs.push([node]);
    return runs;
  }, []);

function trimmed(nodes: JSONContent[]): JSONContent[] {
  const trim = (node: JSONContent | undefined, edge: RegExp) =>
    node?.type === "text" ? { ...node, text: node.text?.replace(edge, "") } : node;
  const out = [...nodes];
  out[0] = trim(out[0], /^\s+/)!;
  out[out.length - 1] = trim(out.at(-1), /\s+$/)!;
  return out.filter(({ type, text }) => type !== "text" || text);
}

const asParagraph = (content: JSONContent[]): JSONContent => ({
  type: "paragraph",
  content,
});

/** An address in the words of a link would link twice. The link itself wins. */
const onceEach = (marks: NonNullable<JSONContent["marks"]>) =>
  marks.filter(({ type }, i) => !marks.slice(i + 1).some((mark) => mark.type === type));

/** Puts blocks that ended up inside words beside them, so the editor can open the page. */
export function tidy(node: JSONContent): JSONContent[] {
  if (node.marks) return [{ ...node, marks: onceEach(node.marks) }];
  if (!node.content) return [node];
  const content = node.content.flatMap(tidy);
  if (node.type === "toggleTitle") {
    const words = content.map((child) =>
      isInline(child)
        ? child
        : { type: "text", text: String(child.attrs?.alt || plain(child) || " ") },
    );
    return [{ ...node, content: words }];
  }
  if (HOLDS_WORDS.has(node.type ?? "")) {
    if (content.every(isInline)) return [{ ...node, content }];
    return runsIn(content).flatMap((run) => {
      if (!isInline(run[0]!)) return run;
      const words = trimmed(run);
      return words.length ? [{ ...node, content: words }] : [];
    });
  }
  if (!HOLDS_BLOCKS.has(node.type ?? "")) return [{ ...node, content }];
  const blocks = runsIn(content).flatMap((run) =>
    isInline(run[0]!) ? [asParagraph(run)] : run,
  );
  if (node.type === "listItem" || node.type === "taskItem") {
    if (blocks[0]?.type !== "paragraph") blocks.unshift({ type: "paragraph" });
    else if (/^(?:\u00a0|&nbsp;)$/.test(plain(blocks[0])))
      blocks[0] = { type: "paragraph" };
  }
  if (blocks.length === 0 && NEEDS_BLOCKS.has(node.type ?? ""))
    blocks.push({ type: "paragraph" });
  return [{ ...node, content: blocks }];
}
