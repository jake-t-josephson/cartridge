// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { UIProvider } from "../../provider/ui-provider";
import { Stat } from "./index";

afterEach(cleanup);

it("says which way a number moved, also to a screen reader", () => {
  render(
    <UIProvider strings={{ downLabel: "Runter" }}>
      <Stat label="Spending" value="$4,120" delta="12%" direction="up" />
      <Stat label="Income" value="$5,000" delta="3%" direction="down" />
    </UIProvider>,
  );
  expect(screen.getByText("Up").textContent).toBe("Up ");
  expect(screen.getByText("Runter")).toBeTruthy();
});
