// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Board, BoardCard, BoardColumn } from "./board";

afterEach(cleanup);

it("names its columns, and shows the cards in them", async () => {
  const onAction = vi.fn();
  render(
    <Board aria-label="Tasks" onMove={() => {}}>
      <BoardColumn id="todo" title="To do" detail="1">
        <BoardCard id="1" onAction={onAction}>
          Buy shoes
        </BoardCard>
      </BoardColumn>
      <BoardColumn id="done" title="Done" />
    </Board>,
  );
  const column = screen.getByRole("region", { name: "To do" });
  await userEvent.click(within(column).getByRole("row", { name: "Buy shoes" }));
  expect(onAction).toHaveBeenCalled();
  expect(within(column).getByRole("button", { name: /drag/i })).toBeTruthy();
  expect(screen.getByRole("region", { name: "Done" })).toBeTruthy();
});
