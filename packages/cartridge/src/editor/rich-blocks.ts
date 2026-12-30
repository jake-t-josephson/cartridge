import {
  Extension,
  type JSONContent,
  Mark,
  type MarkdownToken,
  type MarkdownTokenizer,
  Node,
  markInputRule,
  mergeAttributes,
} from "@tiptap/core";
import { apart } from "./markdown-text";

export const CALLOUT_TONES = ["info", "success", "warning", "danger"] as const;
type CalloutTone = (typeof CALLOUT_TONES)[number];

const ALERTS: Record<CalloutTone, string> = {
  info: "NOTE",
  success: "TIP",
  warning: "WARNING",
  danger: "CAUTION",
};
const toneOf = (alert: string) =>
  CALLOUT_TONES.find((tone) => ALERTS[tone] === alert.toUpperCase()) ?? "info";

const CALLOUT = /^> ?\[!(NOTE|TIP|WARNING|CAUTION|IMPORTANT)\][^\n]*(?:\n>[^\n]*)*/i;

const startOf = (pattern: RegExp) => (src: string) => src.search(pattern);

/** Inside a list Markdown calls a paragraph "text", which would lose its own block. */
const asBlocks = (tokens: MarkdownToken[]) =>
  tokens.map((token) =>
    token.type === "text" ? { ...token, type: "paragraph" } : token,
  );

const childrenOf = (tokens: MarkdownToken[] | undefined, parsed: JSONContent[]) =>
  tokens?.length && parsed.length ? parsed : [{ type: "paragraph" }];

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes: () => ({
    tone: {
      default: "info",
      parseHTML: (element) => element.getAttribute("data-tone") ?? "info",
      renderHTML: ({ tone }) => ({ "data-tone": String(tone) }),
    },
  }),
  parseHTML: () => [{ tag: "div[data-callout]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "div",
    mergeAttributes(HTMLAttributes, {
      "data-callout": "",
      class: "ct-editor__callout",
      role: "note",
    }),
    0,
  ],
  markdownTokenName: "callout",
  markdownTokenizer: {
    name: "callout",
    level: "block",
    start: startOf(/^> ?\[!(NOTE|TIP|WARNING|CAUTION|IMPORTANT)\]/im),
    tokenize: (src, _tokens, lexer) => {
      const match = CALLOUT.exec(src);
      if (!match) return;
      const text = match[0]
        .split("\n")
        .map((line) => line.replace(/^> ?/, ""))
        .join("\n")
        .replace(/^\[![A-Z]+\][ \t]*\n?/i, "")
        .trim();
      return {
        type: "callout",
        raw: match[0],
        tone: toneOf(match[1]!),
        tokens: asBlocks(lexer.blockTokens(text)),
      };
    },
  },
  parseMarkdown: (token, helpers) =>
    helpers.createNode(
      "callout",
      { tone: token.tone },
      childrenOf(token.tokens, helpers.parseChildren(token.tokens ?? [])),
    ),
  renderMarkdown: (node, helpers, { parentType }) => {
    const text = helpers.renderChildren(node.content ?? [], "\n\n");
    const alert = ALERTS[(node.attrs?.tone as CalloutTone | undefined) ?? "info"];
    const quoted = [`[!${alert}]`, ...text.split("\n")]
      .map((line) => `> ${line}`.trimEnd())
      .join("\n");
    return apart(quoted, parentType);
  },
});

export const ToggleTitle = Node.create({
  name: "toggleTitle",
  content: "inline*",
  defining: true,
  parseHTML: () => [{ tag: "summary" }],
  renderHTML: () => ["div", { class: "ct-editor__toggle-title" }, 0],
  renderMarkdown: (node, helpers) => helpers.renderChildren(node.content ?? []),
});

const CODE =
  /\\.|(?<!`)(`+)(?!`)[^\n]*?(?<!`)\1(?!`)|^([ >]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ >]*\3[`~]*[^\S\n]*$/gm;

function readToggle(src: string) {
  if (!/^<details>/i.test(src)) return;
  const withoutCode = src.replace(CODE, (code) => " ".repeat(code.length));
  let depth = 0;
  for (const tag of withoutCode.matchAll(/<(\/?)details>/gi)) {
    depth += tag[1] ? -1 : 1;
    if (depth > 0) continue;
    const raw = src.slice(0, tag.index + tag[0].length);
    const inside = raw.slice("<details>".length, -"</details>".length);
    const title = /^\s*<summary>([^\n]*?)<\/summary>/i.exec(inside);
    return {
      raw,
      title: title?.[1] ?? "",
      body: inside.slice(title?.[0].length ?? 0).trim(),
    };
  }
}

export const Toggle = Node.create({
  name: "toggle",
  group: "block",
  content: "toggleTitle block*",
  defining: true,
  addAttributes: () => ({
    isOpen: {
      default: true,
      parseHTML: () => true,
      renderHTML: ({ isOpen }) => ({ "data-open": isOpen ? "" : null }),
    },
  }),
  parseHTML: () => [{ tag: "details" }, { tag: "div[data-toggle]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "div",
    mergeAttributes(HTMLAttributes, { "data-toggle": "", class: "ct-editor__toggle" }),
    0,
  ],
  markdownTokenName: "toggle",
  markdownTokenizer: {
    name: "toggle",
    level: "block",
    start: startOf(/^<details>/im),
    tokenize: (src, _tokens, lexer) => {
      const found = readToggle(src);
      if (!found) return;
      return {
        type: "toggle",
        raw: found.raw,
        title: lexer.inlineTokens(found.title),
        tokens: asBlocks(lexer.blockTokens(found.body)),
      };
    },
  },
  parseMarkdown: (token, helpers) =>
    helpers.createNode("toggle", {}, [
      helpers.createNode(
        "toggleTitle",
        {},
        helpers.parseInline((token.title as MarkdownToken[] | undefined) ?? []),
      ),
      ...helpers.parseChildren(token.tokens ?? []),
    ]),
  renderMarkdown: (node, helpers) => {
    const [title, ...body] = node.content ?? [];
    const words = title ? helpers.renderChildren(title.content ?? []) : "";
    return `<details>\n<summary>${words}</summary>\n\n${helpers.renderChildren(body, "\n\n")}\n\n</details>`;
  },
  addNodeView() {
    return ({ node, editor, getPos }) => {
      let isOpen = Boolean(node.attrs.isOpen);
      const dom = document.createElement("div");
      const button = document.createElement("button");
      const contentDOM = document.createElement("div");
      dom.className = "ct-editor__toggle";
      button.className = "ct-editor__toggle-button";
      button.type = "button";
      button.contentEditable = "false";
      dom.append(button, contentDOM);
      const show = () => {
        dom.toggleAttribute("data-open", isOpen);
        button.setAttribute("aria-expanded", String(isOpen));
        button.setAttribute(
          "aria-label",
          isOpen ? "Hide what's inside" : "Show what's inside",
        );
      };
      button.addEventListener("click", () => {
        const pos = getPos();
        if (editor.isEditable && pos !== undefined)
          editor.view.dispatch(editor.state.tr.setNodeAttribute(pos, "isOpen", !isOpen));
        else {
          isOpen = !isOpen;
          show();
        }
      });
      show();
      return {
        dom,
        contentDOM,
        ignoreMutation: (change) => !contentDOM.contains(change.target),
        update: (next) => {
          if (next.type.name !== "toggle") return false;
          isOpen = Boolean(next.attrs.isOpen);
          show();
          return true;
        },
      };
    };
  },
  addKeyboardShortcuts() {
    return {
      Backspace: ({ editor }) => {
        const { $from, empty } = editor.state.selection;
        if (!empty || $from.parentOffset > 0 || $from.parent.type.name !== "toggleTitle")
          return false;
        const start = $from.before(-1);
        const { content } = $from.node(-1).toJSON() as JSONContent;
        const [title, ...body] = content ?? [];
        return editor
          .chain()
          .insertContentAt({ from: start, to: $from.after(-1) }, [
            { type: "paragraph", content: title?.content },
            ...body,
          ])
          .setTextSelection(start + 1)
          .run();
      },
    };
  },
});

const HIGHLIGHT = /^==(?!=)((?:\\.|=(?!=)|[^=\\\n])+)==(?!=)/;

export const Highlight = Mark.create({
  name: "highlight",
  parseHTML: () => [{ tag: "mark" }],
  renderHTML: () => ["mark", 0],
  markdownTokenName: "highlight",
  markdownTokenizer: {
    name: "highlight",
    level: "inline",
    start: "==",
    tokenize: (src, _tokens, lexer) => {
      const match = HIGHLIGHT.exec(src);
      if (match)
        return {
          type: "highlight",
          raw: match[0],
          text: match[1],
          tokens: lexer.inlineTokens(match[1]!),
        };
    },
  },
  parseMarkdown: (token, helpers) =>
    helpers.applyMark("highlight", helpers.parseInline(token.tokens ?? [])),
  renderMarkdown: (node, helpers) => `==${helpers.renderChildren(node.content ?? [])}==`,
  addKeyboardShortcuts() {
    return { "Mod-Shift-h": () => this.editor.commands.toggleMark(this.name) };
  },
  addInputRules() {
    return [markInputRule({ find: /(?:^|\s)(==(?!\s)([^=]+)==)$/, type: this.type })];
  },
});

const reads = (name: string, markdownTokenizer: MarkdownTokenizer) =>
  Extension.create({ name, markdownTokenizer });

const readsTag = (tag: "em" | "strong") =>
  reads(`${tag}Tag`, {
    name: tag,
    level: "inline",
    start: `<${tag}>`,
    tokenize: (src, _tokens, lexer) => {
      const found = new RegExp(`^<${tag}>([\\s\\S]*?)</${tag}>`, "i").exec(src);
      if (!found) return;
      return { type: tag, raw: found[0], tokens: lexer.inlineTokens(found[1]!) };
    },
  });

/** The HTML that `toMarkdown` writes itself, read without a browser too. */
export const HTML_IN_MARKDOWN = [
  reads("lineBreaks", {
    name: "br",
    level: "inline",
    start: "<br",
    tokenize: (src) => {
      const raw = /^<br\s*\/?>/i.exec(src)?.[0];
      return raw ? { type: "br", raw } : undefined;
    },
  }),
  readsTag("em"),
  readsTag("strong"),
];
