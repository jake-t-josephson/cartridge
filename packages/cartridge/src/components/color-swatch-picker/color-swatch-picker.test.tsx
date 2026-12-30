// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ColorSwatchPicker } from "../../index";

afterEach(cleanup);

const swatches = () => screen.getAllByRole("option");

it("gives back short hex as you wrote it, and knows it as taken", async () => {
  const onChange = vi.fn();
  render(
    <ColorSwatchPicker
      label="Colour"
      colors={["#f00", "#00f"]}
      disabledColors={["#FF0000"]}
      onChange={onChange}
    />,
  );
  await userEvent.click(swatches()[0]!);
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.click(swatches()[1]!);
  expect(onChange).toHaveBeenLastCalledWith("#00f");
});

it("starts with nothing picked, also when black is a choice", async () => {
  const onChange = vi.fn();
  render(
    <ColorSwatchPicker
      label="Colour"
      colors={["#000000", "#ffffff"]}
      onChange={onChange}
    />,
  );
  expect(swatches().map((s) => s.getAttribute("aria-selected"))).toEqual([
    "false",
    "false",
  ]);
  await userEvent.click(swatches()[0]!);
  expect(onChange).toHaveBeenCalledExactlyOnceWith("#000000");
});

it("reads out its help and sends its value with a form", async () => {
  const { container } = render(
    <form>
      <ColorSwatchPicker
        label="Colour"
        description="Shown on the tag"
        name="color"
        colors={["#ff0000", "#0000ff"]}
      />
    </form>,
  );
  const list = screen.getByRole("listbox", { name: "Colour" });
  expect(
    document.getElementById(list.getAttribute("aria-describedby")!)?.textContent,
  ).toBe("Shown on the tag");
  await userEvent.click(swatches()[1]!);
  expect(new FormData(container.querySelector("form")!).get("color")).toBe("#0000ff");
});
