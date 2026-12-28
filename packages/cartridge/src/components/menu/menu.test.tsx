// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Badge } from "../badge";
import { Button } from "../button";
import { Menu, MenuItem, MenuTrigger } from "./menu";

afterEach(cleanup);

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

it("searches when it has a search label", () => {
  const onAction = vi.fn();
  render(
    <MenuTrigger defaultOpen>
      <Button>Category</Button>
      <Menu searchLabel="Change category" onAction={onAction}>
        <MenuItem id="food">Food &amp; Drink</MenuItem>
        <MenuItem id="travel">Travel</MenuItem>
      </Menu>
    </MenuTrigger>,
  );
  const search = screen.getByRole("searchbox", { name: "Change category" });
  expect(document.activeElement).toBe(search);
  fireEvent.change(search, { target: { value: "trav" } });
  expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
    "Travel",
  ]);
  fireEvent.change(search, { target: { value: "zzz" } });
  expect(screen.getByText("Nothing matches")).toBeTruthy();
});

it("closes on Escape without losing what was picked", () => {
  const onSelectionChange = vi.fn();
  render(
    <MenuTrigger defaultOpen>
      <Button>Tags</Button>
      <Menu
        searchLabel="Change tags"
        selectionMode="multiple"
        defaultSelectedKeys={["trip"]}
        onSelectionChange={onSelectionChange}
      >
        <MenuItem id="trip">Trip</MenuItem>
        <MenuItem id="work">Work</MenuItem>
      </Menu>
    </MenuTrigger>,
  );
  fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Escape" });
  expect(onSelectionChange).not.toHaveBeenCalled();
  expect(screen.queryByRole("menu")).toBeNull();
});

it("offers to create what was typed, without picking it", () => {
  const onCreate = vi.fn();
  const onSelectionChange = vi.fn();
  render(
    <MenuTrigger defaultOpen>
      <Badge isPressable aria-label="Category: Food">
        Food
      </Badge>
      <Menu
        searchLabel="Change category"
        selectionMode="single"
        onSelectionChange={onSelectionChange}
        onCreate={onCreate}
      >
        <MenuItem id="food">Food</MenuItem>
      </Menu>
    </MenuTrigger>,
  );
  const search = screen.getByRole("searchbox");
  expect(screen.queryByText(/Create/)).toBeNull();
  fireEvent.change(search, { target: { value: "Pets " } });
  fireEvent.click(screen.getByText("Create “Pets”"));
  expect(onCreate).toHaveBeenCalledWith("Pets");
  expect(onSelectionChange).not.toHaveBeenCalled();
  expect(screen.queryByRole("menu")).toBeNull();
});
