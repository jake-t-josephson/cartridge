import type { ChainedCommands, Editor as TiptapEditor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import {
  Bold,
  Code,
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
import { findBlocks } from "./blocks";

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

const withProtocol = (url: string) =>
  /^([a-z]+:|\/)/i.test(url) ? url : `https://${url}`;

function LinkDialog({ editor }: { editor: TiptapEditor }) {
  const current = String(editor.getAttributes("link").href ?? "");
  const [url, setUrl] = useState(current);
  return (
    <Dialog title="Link">
      {({ close }) => (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            close();
            const href = withProtocol(url.trim());
            const chain = editor.chain().focus().extendMarkRange("link");
            if (!url.trim()) chain.unsetLink().run();
            else if (editor.state.selection.empty && !current)
              chain
                .insertContent({
                  type: "text",
                  text: url.trim(),
                  marks: [{ type: "link", attrs: { href } }],
                })
                .run();
            else chain.setLink({ href }).run();
          }}
        >
          <TextField
            label="Address"
            description={current ? "Leave it empty to remove the link." : undefined}
            value={url}
            onChange={setUrl}
            autoFocus
          />
          <div className="ct-editor__dialog-actions">
            <Button type="submit">Save</Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

function DescribeDialog({ editor }: { editor: TiptapEditor }) {
  const [alt, setAlt] = useState(String(editor.getAttributes("image").alt ?? ""));
  return (
    <Dialog title="Describe the image">
      {({ close }) => (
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
      )}
    </Dialog>
  );
}

const tableActions = [
  { id: "addRowAfter", label: "Add a row" },
  { id: "addColumnAfter", label: "Add a column" },
  { id: "deleteRow", label: "Remove this row" },
  { id: "deleteColumn", label: "Remove this column" },
  { id: "deleteTable", label: "Remove the table" },
] as const;

interface EditorToolbarProps {
  editor: TiptapEditor;
  pickImages?: () => void;
}

export function EditorToolbar({ editor, pickImages }: EditorToolbarProps) {
  const blocks = findBlocks("", [], pickImages);
  const now = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      active: TOGGLES.flat()
        .filter(({ name }) => e.isActive(name))
        .map(({ name }) => name),
      isLink: e.isActive("link"),
      isTable: e.isActive("table"),
      isImage: e.isActive("image"),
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
          {group.map(({ name, label, Icon, run }) => (
            <ToggleButton
              key={name}
              variant="ghost"
              size="sm"
              isIconOnly
              aria-label={label}
              isSelected={now.active.includes(name)}
              onChange={() => run(editor.chain().focus()).run()}
            >
              <Icon size={16} aria-hidden="true" />
            </ToggleButton>
          ))}
        </div>
      ))}
      <div className="ct-editor__group">
        <DialogTrigger>
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            aria-label={now.isLink ? "Change link" : "Link"}
          >
            <Link2 size={16} aria-hidden="true" />
          </Button>
          <LinkDialog editor={editor} />
        </DialogTrigger>
        {now.isImage && (
          <>
            <DialogTrigger>
              <Button variant="ghost" size="sm">
                Describe
              </Button>
              <DescribeDialog editor={editor} />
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
        )}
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
