// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { useState } from "react";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { SidePanel } from "../side-panel";
import { TextField } from "../text-field";
import { ActionBar } from "./index";

afterEach(cleanup);

function Rows({ onClear }: { onClear?: () => void }) {
  const [count, setCount] = useState(1);
  return (
    <>
      <Button>Row</Button>
      <ActionBar
        selectedCount={count}
        onClear={() => {
          setCount(0);
          onClear?.();
        }}
      >
        <Button>Review</Button>
      </ActionBar>
    </>
  );
}

it("gives the focus back to the row when it goes away", async () => {
  render(<Rows />);
  const row = screen.getByRole("button", { name: "Row" });
  row.focus();
  await userEvent.tab();
  expect(document.activeElement).not.toBe(row);
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(document.activeElement).toBe(row));
});

it("works inside a dialog, and Escape clears without closing it", async () => {
  const [onClear, onOpenChange] = [vi.fn(), vi.fn()];
  render(
    <Dialog title="Pick" isOpen onOpenChange={onOpenChange}>
      <Rows onClear={onClear} />
    </Dialog>,
  );
  screen.getByRole("button", { name: "Review" }).focus();
  await userEvent.keyboard("{Escape}");
  expect(onClear).toHaveBeenCalledTimes(1);
  expect(onOpenChange).not.toHaveBeenCalled();
});

it("gives the focus back to the row that opened a side panel", async () => {
  function Page() {
    const [isOpen, setOpen] = useState(false);
    return (
      <>
        <Button onPress={() => setOpen(true)}>Row</Button>
        {isOpen && (
          <SidePanel title="Run" onOpenChange={setOpen}>
            <TextField label="Name" />
          </SidePanel>
        )}
      </>
    );
  }
  render(<Page />);
  const row = screen.getByRole("button", { name: "Row" });
  await userEvent.click(row);
  await userEvent.tab();
  screen.getByRole("textbox").focus();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(document.activeElement).toBe(row));
  expect(screen.queryByText("Run")).toBeNull();
});
