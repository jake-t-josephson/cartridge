// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { Button, ButtonGroup, ToggleButton, ToggleGroup } from "../../index";

afterEach(cleanup);

it("sets the look of its buttons, unless a button sets its own", () => {
  const html = renderToString(
    <ButtonGroup aria-label="Month" size="sm">
      <Button>Back</Button>
      <Button variant="solid" size="lg">
        Next
      </Button>
    </ButtonGroup>,
  );
  expect(html).toMatch(/<button[^>]*data-variant="outline"[^>]*data-size="sm"[^>]*>Back/);
  expect(html).toMatch(/<button[^>]*data-variant="solid"[^>]*data-size="lg"[^>]*>Next/);
});

it("passes a toggle group's size on", () => {
  const html = renderToString(
    <ToggleGroup aria-label="Period" size="sm">
      <ToggleButton id="month">Month</ToggleButton>
    </ToggleGroup>,
  );
  expect(html).toMatch(/<button[^>]*data-size="sm"[^>]*>Month/);
});

it("keeps one chosen, and gives its id", async () => {
  const onChange = vi.fn();
  render(
    <ToggleGroup aria-label="Period" defaultValue="month" onChange={onChange}>
      <ToggleButton id="month">Month</ToggleButton>
      <ToggleButton id="year">Year</ToggleButton>
    </ToggleGroup>,
  );
  await userEvent.click(screen.getByRole("radio", { name: "Month" }));
  expect(screen.getByRole("radio", { name: "Month" }).getAttribute("aria-checked")).toBe(
    "true",
  );
  await userEvent.click(screen.getByRole("radio", { name: "Year" }));
  expect(onChange).toHaveBeenLastCalledWith("year");
});

it("follows the value it is given", () => {
  const group = (value: string) => (
    <ToggleGroup aria-label="Period" value={value}>
      <ToggleButton id="month">Month</ToggleButton>
      <ToggleButton id="year">Year</ToggleButton>
    </ToggleGroup>
  );
  const { rerender } = render(group("month"));
  rerender(group("year"));
  expect(screen.getByRole("radio", { name: "Year" }).getAttribute("aria-checked")).toBe(
    "true",
  );
});

it("keeps several chosen when asked", async () => {
  const onSelectionChange = vi.fn();
  render(
    <ToggleGroup
      aria-label="Days"
      selectionMode="multiple"
      defaultSelectedKeys={["mon"]}
      onSelectionChange={onSelectionChange}
    >
      <ToggleButton id="mon">Mon</ToggleButton>
      <ToggleButton id="tue">Tue</ToggleButton>
    </ToggleGroup>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Tue" }));
  expect([...(onSelectionChange.mock.lastCall?.[0] as Set<string>)]).toEqual([
    "mon",
    "tue",
  ]);
});
