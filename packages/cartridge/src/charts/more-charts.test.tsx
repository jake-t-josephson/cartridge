// @vitest-environment jsdom
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { BarChart, Heatmap, RadarChart, ScatterChart } from ".";
import { giveSizes } from "../utils/test-sizes";

beforeAll(() => giveSizes(600, 300));
afterEach(cleanup);

const nights = [
  { day: "Mon", sleep: 8, lifted: 205, who: "Sam" },
  { day: "Tue", sleep: 6, lifted: 180, who: "Ana" },
  { day: "Wed", sleep: NaN, lifted: 190, who: "Sam" },
];
const scatter = (
  <ScatterChart
    aria-label="Sleep and lifting"
    data={nights}
    x={(d) => d.sleep}
    y={(d) => d.lifted}
    group={(d) => d.who}
    titleX="Hours"
    titleY="Pounds"
    formatTitle={(d) => d.day}
    formatValue={(v) => `${v} lb`}
  />
);

it("reads the dots of a scatter chart from left to right, without the unknown ones", () => {
  render(scatter);
  expect(document.querySelectorAll(".ct-chart-dot")).toHaveLength(2);
  const chart = screen.getByRole("group");
  fireEvent.keyDown(chart, { key: "ArrowRight" });
  expect(screen.getByRole("status").textContent).toBe("Tue, Ana: Hours 6, Pounds 180 lb");
  fireEvent.keyDown(chart, { key: "ArrowRight" });
  expect(screen.getByRole("status").textContent).toContain("Mon, Sam");
});

it("finds the dot nearest to the pointer, up and down too", () => {
  render(scatter);
  const plot = document.querySelector("svg rect[fill=transparent]")!;
  fireEvent.pointerMove(plot, { clientX: 590, clientY: 0, pointerType: "mouse" });
  expect(screen.getByRole("status").textContent).toContain("Mon");
});

it("draws a scatter chart without any dots", () => {
  render(
    <ScatterChart
      aria-label="Nothing"
      data={[] as typeof nights}
      x={(d) => d.sleep}
      y={(d) => d.lifted}
      titleX="Hours"
      titleY="Pounds"
      formatTitle={(d) => d.day}
    />,
  );
  expect(screen.getByRole("group").getAttribute("tabindex")).toBeNull();
});

it("draws a radar chart to its edge, and reads each corner", () => {
  render(
    <RadarChart
      aria-label="Sets"
      data={[
        { muscle: "Chest", sets: 12 },
        { muscle: "Back", sets: 6 },
        { muscle: "Legs", sets: null },
      ]}
      x={(d) => d.muscle}
      y={(d) => d.sets}
      formatValue={(v) => `${v} sets`}
    />,
  );
  const points = document
    .querySelector("polygon.ct-line")!
    .getAttribute("points")!
    .split(" ")
    .map((point) => point.split(",").map(Number));
  const edge = document
    .querySelectorAll(".ct-chart-web polygon")[3]!
    .getAttribute("points")!
    .split(" ")[0]!
    .split(",")
    .map(Number);
  expect(points[0]).toEqual(edge);
  const chart = screen.getByRole("group");
  fireEvent.keyDown(chart, { key: "End" });
  expect(screen.getByRole("status").textContent).toBe("Legs: —");
});

it("puts a heatmap in rows and columns, darkest at the biggest amount", () => {
  render(
    <Heatmap
      aria-label="Workouts"
      data={[
        { day: "Mon", time: "Morning", count: 4 },
        { day: "Tue", time: "Evening", count: 1 },
      ]}
      x={(d) => d.day}
      y={(d) => d.time}
      amount={(d) => d.count}
      formatValue={(v) => `${v} times`}
      showValue={false}
    />,
  );
  expect(screen.getByRole("table", { name: "Workouts" })).toBeTruthy();
  expect(screen.getAllByRole("rowheader").map((h) => h.textContent)).toEqual([
    "Morning",
    "Evening",
  ]);
  const cells = screen.getAllByRole("cell").filter((c) => c.className);
  expect(cells.map((c) => c.textContent)).toEqual(["4 times", "", "", "1 times"]);
  expect(cells[0]!.style.getPropertyValue("--ct-strength")).toBe("40%");
  expect(cells[3]!.style.getPropertyValue("--ct-strength")).toBe("25%");
});

it("makes the tag of the selected bar a button, only when there is a value", () => {
  const onTagPress = vi.fn();
  const chart = (selectedKey: string) => (
    <BarChart
      aria-label="Food"
      data={[
        { m: "Nov", spent: 4, budget: null },
        { m: "Dec", spent: 5, budget: 6 },
      ]}
      x={(d) => d.m}
      y={(d) => d.spent}
      line={{ key: "budget", label: "Budget", y: (d) => d.budget }}
      isStepped
      showAxes={false}
      selectedKey={selectedKey}
      onTagPress={onTagPress}
      formatY={(v) => `$${v}`}
    />
  );
  const { rerender } = render(chart("Dec"));
  fireEvent.click(screen.getByRole("button", { name: "Budget: $6" }));
  expect(onTagPress).toHaveBeenCalledOnce();
  rerender(chart("Nov"));
  expect(screen.queryByRole("button")).toBeNull();
});
