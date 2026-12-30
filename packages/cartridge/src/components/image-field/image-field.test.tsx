// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImageField } from "./image-field";
import { GridList, GridListItem } from "../grid-list";

describe("ImageField", () => {
  it("is named, and gives you the file", () => {
    const onChange = vi.fn();
    const { container } = render(<ImageField label="Cover" onChange={onChange} />);
    expect(screen.getByRole("group", { name: "Cover" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
    const file = new File(["x"], "cover.jpg", { type: "image/jpeg" });
    fireEvent.change(container.querySelector("input[type=file]")!, {
      target: { files: [file] },
    });
    expect(onChange).toHaveBeenCalledWith(file);
  });
  it("gives null when the picture is removed", () => {
    const onChange = vi.fn();
    render(<ImageField label="Cover" src="/cover.jpg" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Change picture" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});

describe("GridList cards", () => {
  it("shows a picture, or its place, only when asked", () => {
    const { container } = render(
      <GridList aria-label="Books" layout="cards">
        <GridListItem id="a" image="/a.jpg">
          Dune
        </GridListItem>
        <GridListItem id="b" image={null}>
          Emma
        </GridListItem>
        <GridListItem id="c">Ulysses</GridListItem>
      </GridList>,
    );
    expect(screen.getByRole("grid").dataset.layout).toBe("grid");
    expect(container.querySelectorAll(".ct-grid-list__image")).toHaveLength(2);
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(screen.getByRole("row", { name: "Dune" })).toBeTruthy();
  });
});
