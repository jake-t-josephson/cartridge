import type { ChainedCommands, Editor as TiptapEditor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import {
  Bold,
  ChevronDown,
  Code,
  Ellipsis,
  Highlighter,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  type LucideIcon,
  Plus,
  Redo2,
  Strikethrough,
  Trash2,
  Undo2,
} from "lucide-react";
import { DialogTrigger, Toolbar } from "react-aria-components";
import { useState } from "react";
import { Button, ToggleButton } from "../components/button";
import { Dialog } from "../components/dialog";
import { Menu, MenuItem, MenuTrigger } from "../components/menu";
import { Separator } from "../components/separator";
import { TextField } from "../components/text-field";
import { TURN_INTO, canTurn, currentBlock, turnInto } from "./block-actions";
import { BlockActions } from "./block-handle";
import { findBlocks } from "./blocks";
import { SAFE_LINK } from "./document";
import type { EditorBlock } from "./editor";

interface Mark {
  name: string;
  label: string;
  Icon: LucideIcon;
  run: (chain: ChainedCommands) => ChainedCommands;
}

const TOGGLES: Mark[][] = [
  [
    { name: "bold", label: "Bold", Icon: Bold, run: (c) => c.toggleBold() },
    { name: "italic", label: "Italic", Icon: Italic, run: (c) => c.toggleItalic() },
    {
      name: "strike",
      label: "Strikethrough",
      Icon: Strikethrough,
      run: (c) => c.toggleStrike(),
    },
    { name: "code", label: "Code", Icon: Code, run: (c) => c.toggleCode() },
    {
      name: "highlight",
      label: "Highlight",
      Icon: Highlighter,
      run: (c) => c.toggleMark("highlight"),
    },
  ],
  [
    {
      name: "taskList",
      label: "Checklist",
      Icon: ListChecks,
      run: (c) => c.toggleTaskList(),
    },
    {
      name: "bulletList",
      label: "Bulleted list",
      Icon: List,
      run: (c) => c.toggleBulletList(),
    },
    {
      name: "orderedList",
      label: "Numbered list",
      Icon: ListOrdered,
      run: (c) => c.toggleOrderedList(),
    },
  ],
];

const HAS_PROTOCOL = /^[a-z][a-z0-9+.-]*:(?!\d)/i;

/** The address someone meant, or nothing when it can't be a link. */
function addressOf(typed: string): string | undefined {
  const isMail = /^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(typed);
  if (isMail) return `mailto:${typed}`;
  const isWhole = typed.startsWith("/") || HAS_PROTOCOL.test(typed);
  const href = isWhole ? typed : `https://${typed}`;
  return SAFE_LINK.test(href) ? href : undefined;
}

function LinkForm({ editor, close }: { editor: TiptapEditor; close: () => void }) {
  const [current] = useState(() => String(editor.getAttributes("link").href ?? ""));
  const [url, setUrl] = useState(current);
  const [isWrong, setWrong] = useState(false);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const typed = url.trim();
        const href = typed === current ? current : addressOf(typed);
        if (typed && !href) return setWrong(true);
        close();
        const chain = editor.chain().focus().extendMarkRange("link");
        if (!typed || !href) chain.unsetLink().run();
        else if (editor.state.selection.empty && !current)
          chain
            .insertContent({
              type: "text",
              text: typed,
              marks: [{ type: "link", attrs: { href } }],
            })
            .run();
        else chain.setLink({ href }).run();
      }}
    >
      <TextField
        label="Address"
        description={current ? "Leave it empty to remove the link." : undefined}
        isInvalid={isWrong}
        errorMessage="This can't be a link. Try a web address, such as example.com."
        value={url}
        onChange={(next) => {
          setUrl(next);
          setWrong(false);
        }}
        autoFocus
      />
      <div className="ct-editor__dialog-actions">
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}

function DescribeForm({ editor, close }: { editor: TiptapEditor; close: () => void }) {
  const [alt, setAlt] = useState(() => String(editor.getAttributes("image").alt ?? ""));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        close();
        editor.commands.updateAttributes("image", { alt: alt.trim() });
      }}
    >
      <TextField
        label="What it shows"
        description="For people who can't see it, and for search."
        value={alt}
        onChange={setAlt}
        autoFocus
      />
      <div className="ct-editor__dialog-actions">
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}

const tableActions = [
  { id: "addRowAfter", label: "Add a row" },
  { id: "addColumnAfter", label: "Add a column" },
  { id: "deleteRow", label: "Remove this row" },
  { id: "deleteColumn", label: "Remove this column" },
  { id: "deleteTable", label: "Remove the table" },
] as const;

function ToggleGroupButtons({
  editor,
  marks,
  active,
}: {
  editor: TiptapEditor;
  marks: Mark[];
  active: string[];
}) {
  return marks.map(({ name, label, Icon, run }) => (
    <ToggleButton
      key={name}
      variant="ghost"
      size="sm"
      isIconOnly
      aria-label={label}
      isSelected={active.includes(name)}
      onChange={() => run(editor.chain().focus()).run()}
    >
      <Icon size={16} aria-hidden="true" />
    </ToggleButton>
  ));
}

const NAMES: Record<string, string> = {
  paragraph: "text",
  taskList: "checklist",
  bulletList: "bullets",
  orderedList: "numbers",
  blockquote: "quote",
  codeBlock: "code",
};

/** The buttons over the words that are picked. */
export function SelectionToolbar({ editor }: { editor: TiptapEditor }) {
  const now = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const node = e.state.doc.nodeAt(currentBlock(e));
      const type = node?.type.name ?? "paragraph";
      return {
        active: TOGGLES[0]!.filter(({ name }) => e.isActive(name)).map((m) => m.name),
        block:
          type === "heading" ? `heading-${node!.attrs.level}` : (NAMES[type] ?? type),
        isLink: e.isActive("link"),
        isImage: e.isActive("image"),
        canTurn: canTurn(e, currentBlock(e)),
      };
    },
  });
  if (now.isImage)
    return (
      <Toolbar aria-label="Image" className="ct-editor__toolbar">
        <ImageButtons editor={editor} />
      </Toolbar>
    );
  return (
    <Toolbar aria-label="Formatting" className="ct-editor__toolbar">
      {now.canTurn && (
        <>
          <MenuTrigger>
            <Button variant="ghost" size="sm">
              {TURN_INTO.find(({ id }) => id === now.block)?.label ?? "Turn into"}
              <ChevronDown size={14} aria-hidden="true" />
            </Button>
            <Menu
              aria-label="Turn into"
              onAction={(id) => turnInto(editor, currentBlock(editor), String(id))}
            >
              {TURN_INTO.map(({ id, label, Icon }) => (
                <MenuItem key={id} id={id} textValue={label}>
                  <span className="ct-editor__block">
                    <Icon size={16} aria-hidden="true" />
                    {label}
                  </span>
                </MenuItem>
              ))}
            </Menu>
          </MenuTrigger>
          <Separator orientation="vertical" />
        </>
      )}
      <ToggleGroupButtons editor={editor} marks={TOGGLES[0]!} active={now.active} />
      <LinkButton editor={editor} isLink={now.isLink} />
    </Toolbar>
  );
}

function LinkButton({ editor, isLink }: { editor: TiptapEditor; isLink: boolean }) {
  return (
    <DialogTrigger>
      <Button
        variant="ghost"
        size="sm"
        isIconOnly
        aria-label={isLink ? "Change link" : "Link"}
      >
        <Link2 size={16} aria-hidden="true" />
      </Button>
      <Dialog title="Link">
        {({ close }) => <LinkForm editor={editor} close={close} />}
      </Dialog>
    </DialogTrigger>
  );
}

function ImageButtons({ editor }: { editor: TiptapEditor }) {
  return (
    <>
      <DialogTrigger>
        <Button variant="ghost" size="sm">
          Describe
        </Button>
        <Dialog title="Describe the image">
          {({ close }) => <DescribeForm editor={editor} close={close} />}
        </Dialog>
      </DialogTrigger>
      <Button
        variant="ghost"
        size="sm"
        isIconOnly
        aria-label="Remove image"
        onPress={() => editor.chain().focus().deleteSelection().run()}
      >
        <Trash2 size={16} aria-hidden="true" />
      </Button>
    </>
  );
}

interface EditorToolbarProps {
  editor: TiptapEditor;
  pickImages?: () => void;
  extra?: EditorBlock[];
}

export function EditorToolbar({ editor, pickImages, extra }: EditorToolbarProps) {
  const blocks = findBlocks("", [], pickImages, extra);
  const now = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      active: TOGGLES.flat()
        .filter(({ name }) => e.isActive(name))
        .map(({ name }) => name),
      isLink: e.isActive("link"),
      isTable: e.isActive("table"),
      isImage: e.isActive("image"),
      block: currentBlock(e),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  return (
    <Toolbar aria-label="Formatting" className="ct-editor__toolbar">
      <MenuTrigger>
        <Button variant="ghost" size="sm">
          <Plus size={16} aria-hidden="true" />
          Add
        </Button>
        <Menu
          onAction={(id) => {
            const { from } = editor.state.selection;
            blocks.find((block) => block.id === id)?.insert(editor, { from, to: from });
          }}
        >
          {blocks.map(({ id, label, Icon }) => (
            <MenuItem key={id} id={id} textValue={label}>
              <span className="ct-editor__block">
                <Icon size={16} aria-hidden="true" />
                {label}
              </span>
            </MenuItem>
          ))}
        </Menu>
      </MenuTrigger>
      {TOGGLES.map((group) => (
        <div className="ct-editor__group" key={group[0]!.name}>
          <Separator orientation="vertical" />
          <ToggleGroupButtons editor={editor} marks={group} active={now.active} />
        </div>
      ))}
      <div className="ct-editor__group">
        <LinkButton editor={editor} isLink={now.isLink} />
        {now.isImage && <ImageButtons editor={editor} />}
        <MenuTrigger>
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            aria-label="Move or change this block"
          >
            <Ellipsis size={16} aria-hidden="true" />
          </Button>
          <Menu aria-label="Move or change this block">
            <BlockActions editor={editor} pos={now.block} />
          </Menu>
        </MenuTrigger>
        {now.isTable && (
          <MenuTrigger>
            <Button variant="ghost" size="sm">
              Table
            </Button>
            <Menu
              onAction={(id) => {
                const action = tableActions.find((a) => a.id === id);
                if (action) editor.chain().focus()[action.id]().run();
              }}
            >
              {tableActions.map(({ id, label }) => (
                <MenuItem
                  key={id}
                  id={id}
                  tone={id === "deleteTable" ? "danger" : "neutral"}
                >
                  {label}
                </MenuItem>
              ))}
            </Menu>
          </MenuTrigger>
        )}
      </div>
      <div className="ct-editor__group">
        <Separator orientation="vertical" />
        <Button
          variant="ghost"
          size="sm"
          isIconOnly
          aria-label="Undo"
          isDisabled={!now.canUndo}
          onPress={() => editor.chain().focus().undo().run()}
        >
          <Undo2 size={16} aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          isIconOnly
          aria-label="Redo"
          isDisabled={!now.canRedo}
          onPress={() => editor.chain().focus().redo().run()}
        >
          <Redo2 size={16} aria-hidden="true" />
        </Button>
      </div>
    </Toolbar>
  );
}
