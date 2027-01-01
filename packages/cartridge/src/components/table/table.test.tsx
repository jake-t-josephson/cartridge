// @vitest-environment jsdom
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Cell, Column, Row, Table, TableBody, TableFooter, TableHeader } from ".";
import { giveSizes } from "../../utils/test-sizes";

beforeAll(() => giveSizes(600, 400));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const accounts = (props = {}, column = {}) => (
  <Table aria-label="Accounts" {...props}>
    <TableHeader>
      <Column id="name" isRowHeader {...column}>
        Account
      </Column>
      <Column id="balance" isNumeric>
        Balance
      </Column>
    </TableHeader>
    <TableBody>
      <Row id="checking">
        <Cell>Checking</Cell>
        <Cell isNumeric>$10</Cell>
      </Row>
    </TableBody>
    <TableFooter>
      <Row id="total">
        <Cell>Total</Cell>
        <Cell isNumeric>$10</Cell>
      </Row>
    </TableFooter>
  </Table>
);

it("puts totals in a footer that can't be picked", () => {
  const onSelectionChange = vi.fn();
  render(accounts({ selectionMode: "multiple", onSelectionChange }));
  const foot = document.querySelector<HTMLElement>("tfoot")!;
  expect(foot.textContent).toBe("Total$10");
  expect(within(foot).queryByRole("checkbox")).toBeNull();
  expect(foot.querySelectorAll("td, th")).toHaveLength(3);
  fireEvent.click(screen.getAllByRole("checkbox")[0]!);
  expect(screen.getAllByRole("checkbox")).toHaveLength(2);
});

it("lets people resize columns, from the keyboard too", () => {
  const onResizeEnd = vi.fn();
  render(accounts({ allowsResizing: true, onResizeEnd }));
  const sliders = screen.getAllByRole("slider");
  expect(sliders).toHaveLength(2);
  const before = Number(sliders[0]!.getAttribute("value"));
  const resizer = sliders[0]!.closest(".ct-table__resizer")!;
  sliders[0]!.focus();
  fireEvent.keyDown(resizer, { key: "Enter" });
  fireEvent.keyDown(resizer, { key: "ArrowRight" });
  fireEvent.keyUp(resizer, { key: "ArrowRight" });
  fireEvent.keyDown(resizer, { key: "Enter" });
  expect(onResizeEnd).toHaveBeenCalled();
  expect(onResizeEnd.mock.calls.at(-1)![0].get("name")).toBeGreaterThan(before);
});

it("has no resizing on a phone, where there is no room for it", () => {
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  render(accounts({ allowsResizing: true }));
  expect(screen.queryByRole("slider")).toBeNull();
});

it("marks a table with a pinned column, and one that scrolls by itself", () => {
  render(accounts({ maxHeight: 200 }, { isPinned: true }));
  expect(screen.getByRole("grid").classList).toContain("ct-table--pinned");
  const wrap = document.querySelector<HTMLElement>(".ct-table-wrap")!;
  expect(wrap.dataset.scrolls).toBe("");
  expect(wrap.style.maxHeight).toBe("200px");
});
