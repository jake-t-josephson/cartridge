import { type Editor as TiptapEditor, Extension, Node } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import type { Node as Block } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { addressFor, apart } from "./markdown-text";

const FROM_THE_WEB = /^https:/i;
const CANT_KEEP = /^(data|blob|file|http|javascript|about|cid|webkit-fake-url):/i;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

const canKeep = (src: string) => HAS_SCHEME.test(src) && !CANT_KEEP.test(src);

export interface ImageOptions {
  load: (src: string) => Promise<string>;
  hidesWeb?: boolean;
}

export const ImageBlock = Node.create<ImageOptions>({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,
  addOptions: () => ({ load: (src) => Promise.resolve(src) }),
  addAttributes: () => ({ src: { default: "" }, alt: { default: "" } }),
  parseHTML: () => [
    {
      tag: "img[src]",
      getAttrs: (img) => (canKeep(img.getAttribute("src") ?? "") ? null : false),
    },
  ],
  renderHTML: ({ HTMLAttributes }) => ["img", HTMLAttributes],
  markdownTokenName: "image",
  parseMarkdown: (token, helpers) =>
    helpers.createNode("image", { src: token.href ?? "", alt: token.text ?? "" }),
  renderMarkdown: ({ attrs }, _helpers, { parentType }) => {
    const alt = String(attrs?.alt ?? "")
      .replace(/\n/g, " ")
      .replace(/[[\]]/g, "\\$&");
    return apart(`![${alt}](${addressFor(String(attrs?.src ?? ""))})`, parentType);
  },
  addNodeView() {
    const { load, hidesWeb } = this.options;
    return ({ node }) => {
      const dom = document.createElement("figure");
      const img = document.createElement("img");
      const problem = document.createElement("figcaption");
      dom.className = "ct-editor__image";
      problem.textContent = "This image can't be shown";
      img.referrerPolicy = "no-referrer";
      dom.append(img, problem);

      let shown: string | undefined;
      const say = (state: "loading" | "ready" | "failed") => {
        dom.dataset.state = state;
        problem.hidden = state !== "failed";
      };
      const show = ({ attrs }: Block) => {
        const src = String(attrs.src);
        img.alt = String(attrs.alt);
        if (src === shown) return;
        shown = src;
        if (hidesWeb && FROM_THE_WEB.test(src)) {
          problem.textContent = src;
          return say("failed");
        }
        say("loading");
        (FROM_THE_WEB.test(src) ? Promise.resolve(src) : load(src)).then(
          (url) => {
            if (src === shown) img.src = url;
          },
          () => src === shown && say("failed"),
        );
      };
      img.addEventListener("load", () => say("ready"));
      img.addEventListener("error", () => say("failed"));
      show(node);

      return {
        dom,
        ignoreMutation: () => true,
        update: (next) => {
          if (next.type.name !== "image") return false;
          show(next);
          return true;
        },
      };
    };
  },
});

function placeFor(editor: TiptapEditor, pos: number): number {
  const { doc, schema } = editor.state;
  const type = schema.nodes.image!;
  const at = doc.resolve(pos);
  for (let depth = at.depth; depth > 0; depth--) {
    const parent = at.node(depth - 1);
    const index = at.index(depth - 1);
    if (at.node(depth).content.size === 0 && parent.canReplaceWith(index, index, type))
      return at.before(depth);
    if (parent.canReplaceWith(index + 1, index + 1, type)) return at.after(depth);
  }
  return at.depth === 0 ? pos : doc.content.size;
}

type Change = { add: string; pos: number } | { remove: string };

const waiting = new PluginKey<DecorationSet>("imagesWaiting");
const isFor = (id: string) => (spec: { id?: string }) => spec.id === id;

function waitingMark() {
  const mark = document.createElement("p");
  mark.className = "ct-editor__waiting";
  mark.setAttribute("role", "status");
  mark.textContent = "Adding image…";
  return mark;
}

export const ImagesWaiting = Extension.create({
  name: "imagesWaiting",
  addProseMirrorPlugins: () => [
    new Plugin<DecorationSet>({
      key: waiting,
      state: {
        init: () => DecorationSet.empty,
        apply: (tr, old) => {
          const set = old.map(tr.mapping, tr.doc);
          const change = tr.getMeta(waiting) as Change | undefined;
          if (!change) return set;
          if ("remove" in change)
            return set.remove(set.find(undefined, undefined, isFor(change.remove)));
          const spec = { id: change.add, side: 1 };
          return set.add(tr.doc, [Decoration.widget(change.pos, waitingMark, spec)]);
        },
      },
      props: { decorations: (state) => waiting.getState(state) },
    }),
  ],
});

export const imagesIn = (files: Iterable<File> | null | undefined) =>
  [...(files ?? [])].filter(({ type }) => type.startsWith("image/"));

export async function addImages(
  editor: TiptapEditor,
  files: File[],
  save: (file: File) => Promise<string>,
  pos: number = editor.state.selection.from,
) {
  const id = crypto.randomUUID();
  const tell = (change: Change) =>
    editor.view.dispatch(
      editor.state.tr.setMeta(waiting, change).setMeta("addToHistory", false),
    );
  const upload = async (file: File) => save(file);
  tell({ add: id, pos: placeFor(editor, pos) });
  for (const file of files) {
    const src = await upload(file).catch(() => undefined);
    if (editor.isDestroyed) return;
    const [mark] =
      waiting.getState(editor.state)?.find(undefined, undefined, isFor(id)) ?? [];
    if (!src) continue;
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor.commands.insertContentAt(
      mark?.from ?? placeFor(editor, editor.state.selection.from),
      { type: "image", attrs: { src } },
      { updateSelection: false },
    );
  }
  tell({ remove: id });
}

export function hasWords(html: string) {
  const page = new DOMParser().parseFromString(html, "text/html");
  return Boolean(page.body.textContent?.trim());
}
