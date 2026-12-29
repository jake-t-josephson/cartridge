// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MenuItem } from "../menu/menu";
import { CommandMenu } from "./command-menu";

afterEach(cleanup);

it("picks with the arrows while typing, then closes", async () => {
  const [onOpenChange, onAction, onSearchChange] = [vi.fn(), vi.fn(), vi.fn()];
  render(
    <CommandMenu
      aria-label="Search"
      isOpen
      onOpenChange={onOpenChange}
      search=""
      onSearchChange={onSearchChange}
      onAction={onAction}
    >
      <MenuItem id="inbox">Inbox</MenuItem>
      <MenuItem id="tasks">Tasks</MenuItem>
    </CommandMenu>,
  );
  await userEvent.keyboard("t");
  expect(onSearchChange).toHaveBeenCalledWith("t");
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(onAction.mock.calls[0]![0]).toBe("inbox");
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
