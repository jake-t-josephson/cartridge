// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuTrigger,
} from ".";

afterEach(cleanup);

describe("NavigationMenuTrigger", () => {
  const open = () => {
    render(
      <NavigationMenu>
        <NavigationMenuTrigger label="More">
          <NavigationMenuContent>
            <NavigationMenuItem href="/rules">Rules</NavigationMenuItem>
          </NavigationMenuContent>
        </NavigationMenuTrigger>
      </NavigationMenu>,
    );
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByRole("dialog", { name: "More" })).toBeTruthy();
  };
  it("closes when you press outside it", () => {
    open();
    const outside = screen.getByTestId("underlay");
    fireEvent.pointerDown(outside, { button: 0 });
    fireEvent.mouseDown(outside, { button: 0 });
    fireEvent.pointerUp(outside, { button: 0 });
    fireEvent.mouseUp(outside, { button: 0 });
    fireEvent.click(outside, { button: 0 });
    expect(screen.queryByRole("link", { name: "Rules" })).toBeNull();
  });
  it("closes with Escape", () => {
    open();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("link", { name: "Rules" })).toBeNull();
  });
});

it("passes the rest of the props to a button among the links", () => {
  const ref = vi.fn();
  render(
    <NavigationMenu>
      <NavigationMenuItem
        id="new"
        className="mine"
        aria-expanded
        ref={ref}
        onPress={() => {}}
      >
        New
      </NavigationMenuItem>
    </NavigationMenu>,
  );
  const button = screen.getByRole("button", { name: "New" });
  expect(ref).toHaveBeenCalledWith(button);
  expect(button.id).toBe("new");
  expect(button.className).toContain("mine");
  expect(button.getAttribute("aria-expanded")).toBe("true");
});

it("marks the current page, as a link and as a button", () => {
  render(
    <NavigationMenu>
      <NavigationMenuItem href="/" isCurrent>
        Home
      </NavigationMenuItem>
      <NavigationMenuItem onPress={() => {}} isCurrent>
        New
      </NavigationMenuItem>
      <NavigationMenuItem href="/old" aria-current="page">
        Old
      </NavigationMenuItem>
      <NavigationMenuItem href="/rules">Rules</NavigationMenuItem>
    </NavigationMenu>,
  );
  const marks = [...screen.getAllByRole("link"), screen.getByRole("button")];
  expect(marks.map((item) => item.getAttribute("aria-current"))).toEqual([
    "page",
    "page",
    null,
    "page",
  ]);
});
