// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { AlertDialog } from "../alert-dialog";
import { Button } from "../button";
import { Popover } from "../popover";
import { SidePanel } from "../side-panel";
import { ShellSlots } from "../../utils/shell-slots";
import { Dialog, DialogTrigger, FormDialog } from "./index";

afterEach(cleanup);

const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

it("tells its own onOpenChange inside a trigger too", async () => {
  const onOpenChange = vi.fn();
  const overlays = [
    <Dialog key="d" title="D" onOpenChange={onOpenChange}>
      Words
    </Dialog>,
    <Popover key="p" aria-label="P" onOpenChange={onOpenChange}>
      Words
    </Popover>,
    <AlertDialog key="a" title="A" onOpenChange={onOpenChange} />,
    <FormDialog
      key="f"
      title="F"
      submitLabel="Add"
      onSubmit={() => {}}
      onOpenChange={onOpenChange}
    >
      Words
    </FormDialog>,
  ];
  for (const overlay of overlays) {
    render(
      <DialogTrigger>
        <Button>Open</Button>
        {overlay}
      </DialogTrigger>,
    );
    await press("Open");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(onOpenChange.mock.calls).toEqual([[true], [false]]));
    cleanup();
    onOpenChange.mockClear();
  }
});

it("forgets that a form failed when it opens again", async () => {
  const reported = vi.fn((event: ErrorEvent) => event.preventDefault());
  window.addEventListener("error", reported);
  render(
    <DialogTrigger>
      <Button>Open</Button>
      <FormDialog
        title="F"
        submitLabel="Add"
        onSubmit={() => Promise.reject(new Error("no"))}
      >
        Words
      </FormDialog>
    </DialogTrigger>,
  );
  await press("Open");
  await press("Add");
  expect(await screen.findByRole("alert")).toBeTruthy();
  await press("Cancel");
  await press("Open");
  expect(screen.queryByRole("alert")).toBeNull();
  window.removeEventListener("error", reported);
});

it("can't be closed while a form saves, so a failure is never missed", async () => {
  let finish = () => {};
  const onOpenChange = vi.fn();
  render(
    <FormDialog
      title="F"
      submitLabel="Add"
      isOpen
      onOpenChange={onOpenChange}
      onSubmit={() => new Promise<void>((done) => (finish = done))}
    >
      Words
    </FormDialog>,
  );
  await press("Add");
  await press("Close");
  await userEvent.keyboard("{Escape}");
  await userEvent.click(document.querySelector(".ct-dialog-overlay")!);
  expect(onOpenChange).not.toHaveBeenCalled();
  finish();
  await waitFor(() => expect(onOpenChange.mock.calls).toEqual([[false]]));
});

it("submits only its own form, not the one around it", async () => {
  const [inner, outer] = [vi.fn(), vi.fn()];
  render(
    <form onSubmit={outer}>
      <FormDialog title="F" submitLabel="Add" isOpen onSubmit={inner}>
        Words
      </FormDialog>
    </form>,
  );
  await press("Add");
  expect(inner).toHaveBeenCalledTimes(1);
  expect(outer).not.toHaveBeenCalled();
});

it("runs onCancel also when the question was confirmed the time before", async () => {
  const onCancel = vi.fn();
  render(<AlertDialog title="Sure?" isOpen onConfirm={() => {}} onCancel={onCancel} />);
  await press("Confirm");
  expect(onCancel).not.toHaveBeenCalled();
  await press("Cancel");
  expect(onCancel).toHaveBeenCalledTimes(1);
});

it("keeps a side panel in the dialog, not in the app under it", () => {
  const side = document.createElement("div");
  render(
    <ShellSlots value={{ actions: null, side }}>
      <Dialog title="D" isOpen>
        <SidePanel title="Run" onOpenChange={() => {}}>
          Words
        </SidePanel>
      </Dialog>
    </ShellSlots>,
  );
  expect(screen.getByRole("dialog").textContent).toContain("Run");
});

it("puts the picture above the title and keeps its buttons", async () => {
  const onOpenChange = vi.fn();
  render(
    <Dialog
      title="Pull-Up"
      picture={<img src="/a.gif" alt="A pull-up" />}
      isOpen
      onOpenChange={onOpenChange}
    >
      5 sets
    </Dialog>,
  );
  const picture = screen.getByRole("img", { name: "A pull-up" });
  const title = screen.getByRole("heading", { name: "Pull-Up" });
  expect(picture.compareDocumentPosition(title)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(screen.getByRole("dialog", { name: "Pull-Up" })).toBeTruthy();
  await press("Close");
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
