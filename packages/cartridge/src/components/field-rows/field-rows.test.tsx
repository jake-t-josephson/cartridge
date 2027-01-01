// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  FieldRow,
  FieldRows,
  Switch,
  TextField,
  TitleField,
  ToggleButton,
  ToggleGroup,
} from "../../index";

afterEach(cleanup);

it("names a ToggleGroup by its row", () => {
  render(
    <FieldRows>
      <FieldRow label="Who" description="Everyone sees it">
        <ToggleGroup defaultValue="both">
          <ToggleButton id="me">Me</ToggleButton>
          <ToggleButton id="both">Both</ToggleButton>
        </ToggleGroup>
      </FieldRow>
    </FieldRows>,
  );
  expect(screen.getByRole("group", { name: "Who" })).toBeTruthy();
  const group = screen.getByRole("radiogroup", { name: "Who" });
  const help = group.getAttribute("aria-describedby");
  expect(document.getElementById(help!)?.textContent).toBe("Everyone sees it");
});

it("keeps every field's own name and order", async () => {
  render(
    <FieldRows>
      <TitleField aria-label="Name" description="Type the day here too" />
      <Switch>All day</Switch>
      <TextField label="Place" />
    </FieldRows>,
  );
  const title = screen.getByRole("textbox", { name: "Name" });
  expect(document.getElementById(title.getAttribute("aria-describedby")!)).toBeTruthy();
  await userEvent.tab();
  expect(document.activeElement).toBe(title);
  await userEvent.tab();
  expect(document.activeElement).toBe(screen.getByRole("switch", { name: "All day" }));
  await userEvent.tab();
  expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Place" }));
});
