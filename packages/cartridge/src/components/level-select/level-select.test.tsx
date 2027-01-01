// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { LevelSelect } from "./index";

afterEach(cleanup);

const open = async () => {
  await userEvent.click(screen.getByRole("button"));
  return screen.getAllByRole("option").map((option) => option.textContent);
};

it("starts at never and gives the level that was picked", async () => {
  const onChange = vi.fn();
  render(<LevelSelect label="Finish a chore" onChange={onChange} />);
  expect(
    screen.getByRole("button", { name: /Never.*Finish a chore|Finish a chore.*Never/ }),
  ).toBeTruthy();
  expect(await open()).toEqual(["Never", "Ask first", "By itself"]);
  await userEvent.click(screen.getByRole("option", { name: "By itself" }));
  expect(onChange).toHaveBeenCalledWith("alone");
});

it("never lets an agent do by itself what can't be taken back", async () => {
  render(<LevelSelect label="Delete a list" tone="danger" value="alone" />);
  expect(screen.getByRole("button").textContent).toContain("Ask first");
  expect(await open()).toEqual(["Never", "Ask first"]);
});
