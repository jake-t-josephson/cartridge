// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { ToastRegion, toastQueue } from "./index";

afterEach(cleanup);

it("runs Undo over an open dialog, by mouse and with F6, and leaves the dialog open", async () => {
  const [onAction, onOpenChange] = [vi.fn(), vi.fn()];
  render(
    <>
      <ToastRegion />
      <Dialog title="Edit" isOpen onOpenChange={onOpenChange}>
        <Button>Inside</Button>
      </Dialog>
    </>,
  );
  toastQueue.add("Skipped", { actionLabel: "Undo", onAction });
  await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
  await waitFor(() => expect(screen.queryByText("Skipped")).toBeNull());

  toastQueue.add("Moved", { actionLabel: "Undo", onAction });
  await screen.findByText("Moved");
  const inside = screen.getByRole("button", { name: "Inside" });
  inside.focus();
  await userEvent.keyboard("{F6}{Enter}");
  expect(onAction).toHaveBeenCalledTimes(2);
  expect(onOpenChange).not.toHaveBeenCalled();
  await waitFor(() => expect(document.activeElement).toBe(inside));
});

it("runs Undo once when it is pressed twice", async () => {
  const onAction = vi.fn();
  render(<ToastRegion />);
  toastQueue.add("Skipped", { actionLabel: "Undo", onAction });
  const undo = await screen.findByRole("button", { name: "Undo" });
  undo.click();
  undo.click();
  expect(onAction).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByText("Skipped")).toBeNull());
});

it("stays while it has the focus, also when the pointer leaves it", async () => {
  render(<ToastRegion />);
  const id = toastQueue.add("Skipped", { actionLabel: "Undo", duration: 60 });
  const undo = await screen.findByRole("button", { name: "Undo" });
  undo.focus();
  await userEvent.hover(undo);
  await userEvent.unhover(undo);
  await new Promise((done) => setTimeout(done, 150));
  expect(screen.getByText("Skipped")).toBeTruthy();
  toastQueue.remove(id);
  await waitFor(() => expect(screen.queryByText("Skipped")).toBeNull());
});

it("shows what a message means with an icon, not only a colour", async () => {
  render(<ToastRegion />);
  toastQueue.add("Saved", { tone: "success", duration: 0 });
  toastQueue.add("Skipped", { duration: 0 });
  const saved = (await screen.findByText("Saved")).closest(".ct-toast")!;
  expect(saved.querySelector(".ct-toast__icon")).toBeTruthy();
  const skipped = (await screen.findByText("Skipped")).closest(".ct-toast")!;
  expect(skipped.querySelector(".ct-toast__icon")).toBeNull();
});

it("goes away with Escape while it has the focus", async () => {
  render(<ToastRegion />);
  toastQueue.add("Moved to Friday", { actionLabel: "Undo", duration: 0 });
  (await screen.findByRole("button", { name: "Undo" })).focus();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByText("Moved to Friday")).toBeNull());
});
