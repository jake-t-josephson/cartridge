// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import {
  FormDialog,
  TextField,
  ActionBar,
  Alert,
  AlertDialog,
  Button,
  ContextMenu,
  Dialog,
  DialogTrigger,
  Menu,
  MenuDrawer,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Menubar,
  MenubarMenu,
  Popover,
  SubmenuTrigger,
  ToastRegion,
  Tooltip,
  TooltipTrigger,
  toastQueue,
} from "../index";

afterEach(cleanup);

it("opens a dialog, moves into it, and goes back to its button", async () => {
  render(
    <DialogTrigger>
      <Button>Filters</Button>
      <Dialog title="Pick filters">
        {({ close }) => <Button onPress={close}>Done</Button>}
      </Dialog>
    </DialogTrigger>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Filters" }));
  const dialog = screen.getByRole("dialog", { name: "Pick filters" });
  expect(dialog.contains(document.activeElement)).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() =>
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Filters" })),
  );
});

it("closes a dialog with Escape", async () => {
  const onOpenChange = vi.fn();
  render(
    <Dialog title="Edit" isOpen onOpenChange={onOpenChange}>
      Words
    </Dialog>,
  );
  await userEvent.keyboard("{Escape}");
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

it("asks once, waits, and stays open when it fails", async () => {
  const reported = vi.fn((event: ErrorEvent) => event.preventDefault());
  window.addEventListener("error", reported);
  let fail = true;
  const onConfirm = vi.fn(() =>
    fail ? Promise.reject(new Error("no")) : Promise.resolve(),
  );
  render(
    <DialogTrigger>
      <Button>Delete</Button>
      <AlertDialog
        title="Delete it?"
        confirmLabel="Yes, delete"
        tone="danger"
        onConfirm={onConfirm}
      />
    </DialogTrigger>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  const dialog = screen.getByRole("alertdialog", { name: "Delete it?" });
  await userEvent.click(within(dialog).getByRole("button", { name: "Yes, delete" }));
  await waitFor(() => expect(within(dialog).getByRole("alert")).toBeTruthy());
  fail = false;
  await userEvent.click(within(dialog).getByRole("button", { name: "Yes, delete" }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(onConfirm).toHaveBeenCalledTimes(2);
  expect(reported).toHaveBeenCalledTimes(1);
  window.removeEventListener("error", reported);
});

it("does nothing when a question is cancelled", async () => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <DialogTrigger>
      <Button>Delete</Button>
      <AlertDialog title="Delete it?" onConfirm={onConfirm} onCancel={onCancel} />
    </DialogTrigger>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).not.toHaveBeenCalled();
});

it("reports a question that was cancelled while you hold isOpen", async () => {
  const [onCancel, onOpenChange] = [vi.fn(), vi.fn()];
  render(
    <AlertDialog
      title="Delete it?"
      isOpen
      onOpenChange={onOpenChange}
      onCancel={onCancel}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

it("opens a small panel by a button", async () => {
  render(
    <DialogTrigger>
      <Button>More</Button>
      <Popover aria-label="Details">Words</Popover>
    </DialogTrigger>,
  );
  await userEvent.click(screen.getByRole("button", { name: "More" }));
  expect(screen.getByRole("dialog", { name: "Details" }).textContent).toContain("Words");
});

it("shows a hint when its button has the focus, and describes it", async () => {
  render(
    <TooltipTrigger delay={0}>
      <Button>Sync</Button>
      <Tooltip>Gets new transactions</Tooltip>
    </TooltipTrigger>,
  );
  await userEvent.tab();
  const tip = await screen.findByRole("tooltip");
  expect(screen.getByRole("button").getAttribute("aria-describedby")).toBe(tip.id);
});

it("runs an action from a menu in a section and in a submenu", async () => {
  const onAction = vi.fn();
  render(
    <MenuTrigger>
      <Button>Edit</Button>
      <Menu onAction={onAction}>
        <MenuSection title="Row">
          <MenuItem id="copy">Copy</MenuItem>
        </MenuSection>
        <SubmenuTrigger>
          <MenuItem id="move">Move</MenuItem>
          <Menu onAction={onAction}>
            <MenuItem id="up">Up</MenuItem>
          </Menu>
        </SubmenuTrigger>
      </Menu>
    </MenuTrigger>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Edit" }));
  expect(screen.getByRole("group", { name: "Row" })).toBeTruthy();
  await userEvent.keyboard("{End}{ArrowRight}");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Up" }));
  expect(onAction.mock.lastCall?.[0]).toBe("up");
});

it("opens a menu on right-click", async () => {
  const onAction = vi.fn();
  render(
    <ContextMenu
      menu={
        <Menu onAction={onAction}>
          <MenuItem id="open">Open</MenuItem>
        </Menu>
      }
    >
      <Button>Row</Button>
    </ContextMenu>,
  );
  await userEvent.pointer({
    keys: "[MouseRight]",
    target: screen.getByRole("button", { name: "Row" }),
  });
  await userEvent.click(screen.getByRole("menuitem", { name: "Open" }));
  expect(onAction.mock.lastCall?.[0]).toBe("open");
});

it("opens a menu of a menu bar", async () => {
  const onAction = vi.fn();
  render(
    <Menubar aria-label="Editor">
      <MenubarMenu label="File" onAction={onAction}>
        <MenuItem id="save" shortcut="⌘S">
          Save
        </MenuItem>
      </MenubarMenu>
    </Menubar>,
  );
  await userEvent.click(screen.getByRole("button", { name: "File" }));
  await userEvent.click(screen.getByRole("menuitem", { name: /Save/ }));
  expect(onAction.mock.lastCall?.[0]).toBe("save");
});

it("goes a step deeper in the same drawer, and back", async () => {
  const onAction = vi.fn();
  const onBack = vi.fn();
  const drawer = (title: string, back?: () => void) => (
    <MenuDrawer title={title} isOpen onBack={back} onAction={onAction}>
      <MenuItem id="tags" showArrow>
        Edit tags
      </MenuItem>
    </MenuDrawer>
  );
  const { rerender } = render(drawer("3 selected"));
  await userEvent.click(screen.getByRole("menuitem", { name: "Edit tags" }));
  expect(onAction.mock.lastCall?.[0]).toBe("tags");
  rerender(drawer("Tags", onBack));
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
  expect(screen.getByRole("dialog", { name: "Tags" })).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(onBack).toHaveBeenCalledTimes(1);
});

it("interrupts only for a warning or a danger", async () => {
  const onDismiss = vi.fn();
  const { rerender } = render(
    <Alert tone="info" title="Saved" onDismiss={onDismiss}>
      Fine
    </Alert>,
  );
  expect(screen.queryByRole("alert")).toBeNull();
  await userEvent.click(screen.getByRole("button"));
  expect(onDismiss).toHaveBeenCalledTimes(1);
  rerender(
    <Alert tone="danger" title="Failed">
      Sign in again
    </Alert>,
  );
  expect(screen.getByRole("alert").textContent).toContain("Failed");
});

it("shows a message and takes it away", async () => {
  render(<ToastRegion />);
  const id = toastQueue.add("Saved", { tone: "success" });
  expect(await screen.findByText("Saved")).toBeTruthy();
  toastQueue.remove(id);
  await waitFor(() => expect(screen.queryByText("Saved")).toBeNull());
});

it("offers Undo in a message, once", async () => {
  const onAction = vi.fn();
  render(<ToastRegion />);
  toastQueue.add("Skipped", { actionLabel: "Undo", onAction });
  await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
  expect(onAction).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByText("Skipped")).toBeNull());
});

it("shows the bar only while something is picked, and clears with Escape", async () => {
  const onClear = vi.fn();
  const bar = (count: number) => (
    <ActionBar selectedCount={count} detail="$7" onClear={onClear}>
      <Button>Review</Button>
    </ActionBar>
  );
  const { rerender } = render(bar(0));
  expect(screen.queryByRole("button", { name: "Review" })).toBeNull();
  rerender(bar(2));
  screen.getByRole("button", { name: "Review" }).focus();
  await userEvent.keyboard("{Escape}");
  expect(onClear).toHaveBeenCalledTimes(1);
});

it("saves a form, shows a failure, and closes only when it worked", async () => {
  const reported = vi.fn((event: ErrorEvent) => event.preventDefault());
  window.addEventListener("error", reported);
  let fail = true;
  const onSubmit = vi.fn((form: FormData) =>
    fail ? Promise.reject(new Error("no")) : Promise.resolve(form),
  );
  const onOpenChange = vi.fn();
  render(
    <FormDialog
      title="Add account"
      submitLabel="Add"
      isOpen
      onOpenChange={onOpenChange}
      onSubmit={onSubmit}
      extraAction={<Button variant="ghost">Delete</Button>}
    >
      <TextField label="Name" name="name" isRequired />
    </FormDialog>,
  );
  const add = () => userEvent.click(screen.getByRole("button", { name: "Add" }));
  await add();
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.type(screen.getByLabelText(/Name/), "Checking");
  await add();
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(onOpenChange).not.toHaveBeenCalled();
  fail = false;
  await add();
  expect(onSubmit.mock.lastCall?.[0].get("name")).toBe("Checking");
  await waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false));
  window.removeEventListener("error", reported);
});

it("puts a dialog's buttons at the end, and lets them close it", async () => {
  const onOpenChange = vi.fn();
  render(
    <Dialog
      title="Finished"
      isOpen
      onOpenChange={onOpenChange}
      actions={({ close }) => <Button onPress={close}>Done</Button>}
    >
      Words
    </Dialog>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

it("says what an icon does to people who point at it", async () => {
  render(
    <Button isIconOnly showTooltip aria-label="Sync now">
      ↻
    </Button>,
  );
  await userEvent.tab();
  expect((await screen.findByRole("tooltip")).textContent).toBe("Sync now");
  expect(screen.getByRole("button", { name: "Sync now" })).toBeTruthy();
});
