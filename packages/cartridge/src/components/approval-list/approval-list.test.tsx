// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ApprovalList, type ApprovalRequest } from "./index";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const items: ApprovalRequest[] = [
  { id: "1", title: "Finish plants", description: "You said so", detail: "Claude" },
  { id: "2", title: "Move passport" },
  { id: "3", title: "Delete trip", tone: "danger", children: "All 4 days" },
];
const button = (name: string) => screen.getByRole("button", { name });

function show(onApprove = vi.fn(), onDeny = vi.fn()) {
  render(
    <ApprovalList
      aria-label="Waiting"
      items={items}
      onApprove={onApprove}
      onDeny={onDeny}
    />,
  );
  return { onApprove, onDeny };
}

it("answers one on its row", async () => {
  const { onApprove, onDeny } = show();
  await userEvent.click(button("Allow: Delete trip"));
  expect(onApprove).toHaveBeenCalledWith(["3"]);
  await userEvent.click(button("Don’t allow: Move passport"));
  expect(onDeny).toHaveBeenCalledWith(["2"]);
  expect(onApprove).toHaveBeenCalledTimes(1);
});

it("answers several at once, but never what can't be taken back", async () => {
  const { onApprove } = show();
  const boxes = screen.getAllByRole("checkbox");
  for (const box of boxes) await userEvent.click(box);
  expect(screen.getByText("2 selected")).toBeTruthy();
  await userEvent.click(button("Allow"));
  expect(onApprove).toHaveBeenCalledWith(["1", "2"]);
  await waitFor(() => expect(screen.queryByText("2 selected")).toBeNull());
});

it("leaves out what can't be taken back when everything is picked with the keyboard", async () => {
  const { onApprove } = show();
  screen.getByRole("row", { name: "Finish plants" }).focus();
  await userEvent.keyboard("{Control>}a{/Control}");
  await userEvent.click(button("Allow"));
  expect(onApprove).toHaveBeenCalledWith(["1", "2"]);
});

it("runs one answer at a time, and says when it failed", async () => {
  vi.stubGlobal("reportError", vi.fn());
  let fail = (_: Error) => {};
  const { onApprove, onDeny } = show(
    vi.fn(() => new Promise((_, reject) => (fail = reject))),
  );
  await userEvent.click(button("Allow: Finish plants"));
  await userEvent.click(button("Don’t allow: Move passport"));
  expect(onApprove).toHaveBeenCalledTimes(1);
  expect(onDeny).not.toHaveBeenCalled();
  fail(new Error("no"));
  expect(await screen.findByText(/didn’t work/)).toBeTruthy();
});
