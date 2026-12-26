import { expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { Button, ButtonGroup, ToggleButton, ToggleGroup } from "../../index";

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
