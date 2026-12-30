// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Avatar } from "../../index";

afterEach(cleanup);

const shown = () => document.querySelector(".ct-avatar")?.textContent;

it("tries again when the picture's address changes", () => {
  const { rerender } = render(<Avatar alt="Sam Lee" src="/gone.png" />);
  fireEvent.error(screen.getByRole("img"));
  expect(shown()).toBe("SL");
  rerender(<Avatar alt="Sam Lee" src="/new.png" />);
  expect(document.querySelector("img")?.getAttribute("src")).toBe("/new.png");
});

it("keeps a name of your own", () => {
  render(<Avatar fallback="Jo Bell" role="img" aria-label="Household" />);
  expect(screen.getByRole("img", { name: "Household" })).toBeTruthy();
});

it("takes whole characters as initials", () => {
  render(<Avatar alt="😀 bell" />);
  expect(shown()).toBe("😀B");
});
