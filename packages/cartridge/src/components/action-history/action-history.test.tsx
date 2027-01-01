// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ActionHistory, type PastAction } from "./index";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const items: PastAction[] = [
  {
    id: "1",
    title: "Finish plants",
    detail: "9 AM",
    description: "Claude",
    status: "done",
  },
  { id: "2", title: "Move passport", status: "done" },
  { id: "3", title: "Delete trip", status: "done", tone: "danger" },
  { id: "4", title: "Add dentist", status: "denied" },
  { id: "5", title: "Call Sam", status: "failed", description: "No number" },
  { id: "6", title: "Book train", status: "undone" },
];
const undo = (title: string) => screen.queryByRole("button", { name: `Undo: ${title}` });

it("offers Undo only on what was done and can be taken back", () => {
  render(<ActionHistory aria-label="Done" items={items} onUndo={vi.fn()} />);
  expect(screen.getAllByRole("button")).toHaveLength(2);
  expect(screen.getByText("9 AM · Claude")).toBeTruthy();
  for (const word of ["Done", "Denied", "Failed", "Undone"])
    expect(screen.getByText(word)).toBeTruthy();
});

it("has no Undo without onUndo", () => {
  render(<ActionHistory aria-label="Done" items={items} />);
  expect(screen.queryAllByRole("button")).toHaveLength(0);
});

it("undoes one at a time and keeps the keyboard on that row", async () => {
  let finish = () => {};
  const onUndo = vi.fn(() => new Promise<void>((done) => (finish = done)));
  const { rerender } = render(
    <ActionHistory aria-label="Done" items={items} onUndo={onUndo} />,
  );
  await userEvent.click(undo("Finish plants")!);
  expect(undo("Move passport")).toHaveProperty("disabled", true);
  expect(onUndo.mock.calls).toEqual([["1"]]);
  finish();
  rerender(
    <ActionHistory
      aria-label="Done"
      items={items.map((one) => (one.id === "1" ? { ...one, status: "undone" } : one))}
      onUndo={onUndo}
    />,
  );
  await waitFor(() => expect(undo("Finish plants")).toBeNull());
  expect(document.activeElement).toBe(screen.getByRole("row", { name: "Finish plants" }));
});

it("says when it failed", async () => {
  vi.stubGlobal("reportError", vi.fn());
  render(
    <ActionHistory
      aria-label="Done"
      items={items}
      onUndo={() => Promise.reject(new Error("no"))}
    />,
  );
  await userEvent.click(undo("Move passport")!);
  expect(await screen.findByText(/didn’t work/)).toBeTruthy();
  expect(undo("Move passport")).toBeTruthy();
});
