// @vitest-environment jsdom
import { useState } from "react";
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
      inputValue=""
      onInputChange={onSearchChange}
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

it("picks the first match with Enter, also when typing leaves the list as it was", async () => {
  const onAction = vi.fn();
  function Tags() {
    const [search, setSearch] = useState("");
    return (
      <CommandMenu
        aria-label="Tags"
        isOpen
        onOpenChange={() => {}}
        inputValue={search}
        onInputChange={setSearch}
        onAction={onAction}
      >
        <MenuItem id="gear">Gear</MenuItem>
      </CommandMenu>
    );
  }
  render(<Tags />);
  await userEvent.keyboard("{Enter}");
  expect(onAction).not.toHaveBeenCalled();
  await userEvent.keyboard("gear{Enter}");
  expect(onAction).toHaveBeenCalledOnce();
  expect(onAction.mock.calls[0]![0]).toBe("gear");
});
