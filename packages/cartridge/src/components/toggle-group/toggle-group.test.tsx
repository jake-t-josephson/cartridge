// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ToggleButton, ToggleGroup } from "../../index";

afterEach(cleanup);

it("says nothing when the chosen one is pressed again", async () => {
  const onChange = vi.fn();
  render(
    <ToggleGroup aria-label="Period" defaultValue="month" onChange={onChange}>
      <ToggleButton id="month">Month</ToggleButton>
      <ToggleButton id="year">Year</ToggleButton>
    </ToggleGroup>,
  );
  await userEvent.click(screen.getByText("Month"));
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.click(screen.getByText("Year"));
  await userEvent.click(screen.getByText("Year"));
  expect(onChange).toHaveBeenCalledExactlyOnceWith("year");
});

it("shows the name of an icon alone", async () => {
  render(
    <ToggleButton isIconOnly showTooltip aria-label="Bold">
      B
    </ToggleButton>,
  );
  await userEvent.tab();
  expect((await screen.findByRole("tooltip")).textContent).toContain("Bold");
});
