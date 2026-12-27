// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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
