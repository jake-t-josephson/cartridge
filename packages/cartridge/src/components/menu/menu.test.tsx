// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useState } from "react";
import { Badge } from "../badge";
import { Button } from "../button";
import userEvent from "@testing-library/user-event";
import { Dialog } from "../dialog";
import { ContextMenu } from "./context-menu";
import { Menu, MenuDrawer, MenuItem, MenuTrigger, SubmenuTrigger } from "./menu";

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
  const onAction = vi.fn();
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
        onAction={onAction}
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
  expect(onAction).not.toHaveBeenCalled();
  expect(screen.queryByRole("menu")).toBeNull();
});

it("picks once when Enter follows right after typing", async () => {
  const onSelectionChange = vi.fn();
  render(
    <MenuTrigger defaultOpen>
      <Button>Tags</Button>
      <Menu
        searchLabel="Change tags"
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      >
        <MenuItem id="trip">Trip</MenuItem>
        <MenuItem id="work">Work</MenuItem>
      </Menu>
    </MenuTrigger>,
  );
  await userEvent.type(screen.getByRole("searchbox"), "wor{Enter}");
  expect(
    onSelectionChange.mock.calls.map(([keys]) => [...(keys as Set<string>)]),
  ).toEqual([["work"]]);
});

it("finds an item whose name has a number in it", async () => {
  render(
    <MenuTrigger defaultOpen>
      <Button>Go</Button>
      <Menu searchLabel="Find">
        <MenuItem id="open">{3} open bills</MenuItem>
      </Menu>
    </MenuTrigger>,
  );
  await userEvent.type(screen.getByRole("searchbox"), "bills");
  expect(screen.getByRole("menuitem").textContent).toBe("3 open bills");
});

const rightClick = (target: Element) =>
  userEvent.pointer({ keys: "[MouseRight]", target });

it("closes the whole right-click menu after a choice in its submenu", async () => {
  render(
    <ContextMenu
      menu={
        <Menu>
          <SubmenuTrigger>
            <MenuItem id="move">Move</MenuItem>
            <Menu>
              <MenuItem id="up">Up</MenuItem>
            </Menu>
          </SubmenuTrigger>
        </Menu>
      }
    >
      <Button>Row</Button>
    </ContextMenu>,
  );
  await rightClick(screen.getByRole("button", { name: "Row" }));
  await userEvent.keyboard("{ArrowRight}");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Up" }));
  expect(screen.queryByRole("menu")).toBeNull();
});

it("leaves a right-click in a dialog opened from the row alone", async () => {
  render(
    <ContextMenu
      menu={
        <Menu>
          <MenuItem id="hide">Hide</MenuItem>
        </Menu>
      }
    >
      <Dialog title="Edit" isOpen>
        Words
      </Dialog>
    </ContextMenu>,
  );
  await rightClick(screen.getByText("Words"));
  expect(screen.queryByRole("menu")).toBeNull();
});

it("opens a searchable right-click menu as a drawer on a phone", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("max-width"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  render(
    <ContextMenu
      menu={
        <Menu aria-label="Row" searchLabel="Find">
          <MenuItem id="hide">Hide</MenuItem>
        </Menu>
      }
    >
      <Button>Row</Button>
    </ContextMenu>,
  );
  await rightClick(screen.getByRole("button", { name: "Row" }));
  expect(screen.getByRole("dialog", { name: "Row" })).toBeTruthy();
  vi.unstubAllGlobals();
});

it("goes a step deeper with other items, and keeps the focus in the drawer", async () => {
  function Steps() {
    const [isDeeper, setDeeper] = useState(false);
    return (
      <MenuDrawer
        title={isDeeper ? "Tags" : "3 selected"}
        isOpen
        onBack={isDeeper ? () => setDeeper(false) : undefined}
        onAction={() => setDeeper(true)}
      >
        {isDeeper ? (
          <MenuItem id="trip">Trip</MenuItem>
        ) : (
          <MenuItem id="tags" showArrow>
            Edit tags
          </MenuItem>
        )}
      </MenuDrawer>
    );
  }
  render(<Steps />);
  screen.getByRole("menuitem", { name: "Edit tags" }).focus();
  await userEvent.keyboard("{Enter}");
  const drawer = screen.getByRole("dialog", { name: "Tags" });
  expect(screen.getByRole("menuitem", { name: "Trip" })).toBeTruthy();
  expect(drawer.contains(document.activeElement)).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByRole("menuitem", { name: "Edit tags" })).toBeTruthy();
  expect(
    screen.getByRole("dialog", { name: "3 selected" }).contains(document.activeElement),
  ).toBe(true);
});

function FilterExample({ onPick }: { onPick?: (ids: string[]) => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <MenuTrigger>
      <Button>Filter</Button>
      <Menu aria-label="Filter" searchLabel="Add filter">
        <SubmenuTrigger>
          <MenuItem id="category">Category</MenuItem>
          <Menu
            selectionMode="multiple"
            shouldCloseOnSelect={false}
            selectedKeys={picked}
            onSelectionChange={(keys) => {
              setPicked([...keys].map(String));
              onPick?.([...keys].map(String));
            }}
          >
            <MenuItem id="coffee">Coffee</MenuItem>
            <MenuItem id="gas">Gas</MenuItem>
          </Menu>
        </SubmenuTrigger>
        <SubmenuTrigger>
          <MenuItem id="account">Account</MenuItem>
          <Menu searchLabel="Search accounts" onAction={(id) => onPick?.([String(id)])}>
            <MenuItem id="checking">Checking</MenuItem>
          </Menu>
        </SubmenuTrigger>
      </Menu>
    </MenuTrigger>
  );
}

it("opens a submenu from a menu with a search box", async () => {
  const onPick = vi.fn();
  render(<FilterExample onPick={onPick} />);
  await userEvent.click(screen.getByRole("button", { name: "Filter" }));
  expect(screen.queryByText("Coffee")).toBeNull();
  await userEvent.keyboard("{ArrowDown}{ArrowRight}");
  await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Coffee" }));
  await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Gas" }));
  expect(onPick).toHaveBeenLastCalledWith(["coffee", "gas"]);
});

it("searches what is in the submenus too", async () => {
  const onPick = vi.fn();
  render(<FilterExample onPick={onPick} />);
  await userEvent.click(screen.getByRole("button", { name: "Filter" }));
  const search = screen.getByRole("searchbox", { name: "Add filter" });
  await userEvent.type(search, "cof");
  await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Coffee" }));
  expect(onPick).toHaveBeenLastCalledWith(["coffee"]);
  expect(
    screen.getByRole("menuitemcheckbox", { name: "Coffee" }).getAttribute("aria-checked"),
  ).toBe("true");
  await userEvent.clear(search);
  await userEvent.type(search, "checki");
  await userEvent.click(screen.getByRole("menuitem", { name: "Checking" }));
  expect(onPick).toHaveBeenLastCalledWith(["checking"]);
});

it("makes submenus steps of the same drawer on a phone", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("max-width"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  const onPick = vi.fn();
  render(<FilterExample onPick={onPick} />);
  await userEvent.click(screen.getByRole("button", { name: "Filter" }));
  await userEvent.click(screen.getByRole("menuitem", { name: "Category" }));
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "Category" })).toBeTruthy();
  await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Coffee" }));
  expect(onPick).toHaveBeenLastCalledWith(["coffee"]);
  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByRole("heading", { name: "Filter" })).toBeTruthy();
  await userEvent.click(screen.getByRole("menuitem", { name: "Account" }));
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  await userEvent.click(screen.getByRole("button", { name: "Filter" }));
  expect(screen.getByRole("heading", { name: "Filter" })).toBeTruthy();
  vi.unstubAllGlobals();
});
