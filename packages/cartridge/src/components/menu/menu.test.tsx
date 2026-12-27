// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Button } from "../button";
import { Menu, MenuItem, MenuTrigger } from "./menu";

it("jumps to an item as you type its name", () => {
  render(
    <MenuTrigger defaultOpen>
      <Button>Category</Button>
      <Menu>
        <MenuItem id="food">Food</MenuItem>
        <MenuItem id="travel">Travel</MenuItem>
      </Menu>
    </MenuTrigger>,
  );
  const food = screen.getByRole("menuitem", { name: "Food" });
  food.focus();
  fireEvent.keyDown(food, { key: "t" });
  expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Travel" }));
});
