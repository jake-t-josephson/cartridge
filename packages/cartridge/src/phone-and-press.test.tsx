// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Form } from "react-aria-components";
import { Button, Cell, Column, Row, Table, TableBody, TableHeader, TextField } from ".";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function Orders({ isVirtualized }: { isVirtualized?: boolean }) {
  return (
    <Table aria-label="Orders" selectionMode="multiple" isVirtualized={isVirtualized}>
      <TableHeader>
        <Column isSecondary>Order</Column>
        <Column isRowHeader>Customer</Column>
        <Column isSecondary>Date</Column>
        <Column isNumeric>Total</Column>
      </TableHeader>
      <TableBody>
        <Row id="1">
          <Cell>ORD-1</Cell>
          <Cell>Sam Reed</Cell>
          <Cell>Jan 8</Cell>
          <Cell isNumeric>$42.00</Cell>
        </Row>
      </TableBody>
    </Table>
  );
}

describe("secondary columns", () => {
  it("marks the cells under them, also after the checkbox", () => {
    render(<Orders />);
    const marked = document.querySelectorAll(".ct-table__secondary");
    expect([...marked].map((e) => e.textContent)).toEqual(["ORD-1", "Jan 8"]);
    const style = screen.getByRole("grid").style;
    expect(style.getPropertyValue("--ct-table-tracks")).toBe("auto minmax(0, 1fr) auto");
    expect(style.getPropertyValue("--ct-table-name")).toBe("2");
    expect(style.getPropertyValue("--ct-table-lines")).toBe("3");
  });

  it("keeps every cell and heading, and lets none of it reach the page", () => {
    render(<Orders />);
    expect(screen.getAllByRole("columnheader")).toHaveLength(5);
    expect(screen.getByRole("gridcell", { name: "Jan 8" })).toBeTruthy();
    expect(document.querySelector("[issecondary]")).toBeNull();
  });

  it("leaves a virtualized table alone", () => {
    render(<Orders isVirtualized />);
    expect(screen.getByRole("grid").className).not.toContain("tucked");
  });
});

describe("an error while something is pressed", () => {
  const form = (
    <Form>
      <TextField label="Name" validate={(value) => (value ? null : "Enter your name")} />
      <Button type="submit">Save</Button>
    </Form>
  );

  it("stays until the press is over", () => {
    vi.useFakeTimers();
    render(form);
    const name = screen.getByLabelText("Name");
    const save = screen.getByRole("button");
    fireEvent.click(save);
    expect(screen.getByText("Enter your name")).toBeTruthy();
    act(() => name.focus());
    fireEvent.input(name, { target: { value: "Sam" } });
    fireEvent(save, new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    fireEvent(name, new Event("change", { bubbles: true }));
    act(() => name.blur());
    expect(screen.queryByText("Enter your name")).toBeTruthy();
    fireEvent(save, new MouseEvent("pointerup", { bubbles: true, button: 0 }));
    act(() => void vi.runAllTimers());
    expect(screen.queryByText("Enter your name")).toBeNull();
  });

  it("goes away at once with the keyboard", () => {
    render(form);
    const name = screen.getByLabelText("Name");
    fireEvent.click(screen.getByRole("button"));
    act(() => name.focus());
    fireEvent.input(name, { target: { value: "Sam" } });
    fireEvent(name, new Event("change", { bubbles: true }));
    act(() => name.blur());
    expect(screen.queryByText("Enter your name")).toBeNull();
  });
});
