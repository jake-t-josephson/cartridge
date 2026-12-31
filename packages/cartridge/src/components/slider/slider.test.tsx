// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Slider } from "../../index";

afterEach(cleanup);

const named = (element: HTMLElement) =>
  (element.getAttribute("aria-labelledby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id))
    .map((part) => part?.getAttribute("aria-label") ?? part?.textContent)
    .join(" ");

it("tells its two thumbs apart", () => {
  render(<Slider label="Price" defaultValue={[20, 80]} />);
  expect(screen.getAllByRole("slider").map(named)).toEqual(["1 Price", "2 Price"]);
});

it("reads out its help", () => {
  render(<Slider label="Price" description="Per night" defaultValue={20} />);
  const id = screen.getByRole("slider").getAttribute("aria-describedby");
  expect(document.getElementById(id ?? "")?.textContent).toBe("Per night");
});

it("fills upwards when it is vertical", () => {
  render(<Slider label="Volume" orientation="vertical" defaultValue={30} />);
  const fill = document.querySelector<HTMLElement>(".ct-slider__fill");
  expect(fill?.style.getPropertyValue("--ct-slider-from")).toBe("0%");
  expect(fill?.style.getPropertyValue("--ct-slider-size")).toBe("30%");
  expect(fill?.style.width).toBe("");
});

it("only fills to its edge when it has one thumb", () => {
  render(
    <>
      <Slider label="Volume" defaultValue={30} />
      <Slider label="Price" defaultValue={[20, 80]} />
    </>,
  );
  const tracks = [...document.querySelectorAll(".ct-slider__track")];
  expect(tracks.map((track) => track.hasAttribute("data-range"))).toEqual([false, true]);
});

it("sends its values with a form", () => {
  const { container } = render(
    <form>
      <Slider label="Price" name="price" defaultValue={[20, 80]} />
    </form>,
  );
  expect(new FormData(container.querySelector("form")!).getAll("price")).toEqual([
    "20",
    "80",
  ]);
});
