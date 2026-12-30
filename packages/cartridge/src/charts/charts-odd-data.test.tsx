// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UIProvider } from "../provider/ui-provider";
import {
  BarChart,
  BarList,
  CalendarHeatmap,
  ChartFrame,
  DonutChart,
  LineChart,
  Sparkline,
  Treemap,
  WaterfallChart,
} from ".";

vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    disconnect() {}
  },
);
vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(400);
afterEach(cleanup);

interface Point {
  d: number;
  v: number;
}
const points = (...values: (number | null | undefined)[]) =>
  values.map((v, i) => ({ d: i + 1, v: v as number }));
const x = ({ d }: Point) => new Date(2027, 0, d);
const k = ({ d }: Point) => `k${d}`;
const y = ({ v }: Point) => v;
const odd = points(1, NaN, 3, undefined, 5, Infinity, null, 6);
const ticks = () =>
  [...document.querySelectorAll(".visx-axis-left text")].map((t) =>
    Number(t.textContent?.replace("−", "-").replace(/,/g, "")),
  );

const charts: Record<string, (props: object) => ReactElement> = {
  LineChart: (p) => <LineChart aria-label="c" data={odd} x={x} y={y} showArea {...p} />,
  BarChart: (p) => (
    <BarChart
      aria-label="c"
      data={odd}
      x={k}
      y={y}
      line={{ key: "l", label: "Line", y }}
      {...p}
    />
  ),
  Sparkline: (p) => <Sparkline aria-label="c" data={odd} x={x} y={y} {...p} />,
  DonutChart: (p) => (
    <DonutChart
      aria-label="c"
      data={odd.map((d) => ({ label: "Same", value: d.v }))}
      {...p}
    />
  ),
  BarList: (p) => (
    <BarList
      aria-label="c"
      data={odd.map((d) => ({ label: "Same", value: d.v }))}
      {...p}
    />
  ),
  WaterfallChart: (p) => (
    <WaterfallChart
      aria-label="c"
      data={[
        ...odd.map((d) => ({ label: "Same", value: d.v })),
        { label: "Left", isTotal: true },
      ]}
      {...p}
    />
  ),
  Treemap: (p) => (
    <Treemap
      aria-label="c"
      data={odd.map((d) => ({ label: "Same", value: d.v, change: NaN }))}
      changeLimit={0}
      {...p}
    />
  ),
  CalendarHeatmap: (p) => (
    <CalendarHeatmap
      aria-label="c"
      month="2027-01"
      data={{ "2027-01-01": NaN, "2027-01-02": 4, "2027-01-03": Infinity }}
      {...p}
    />
  ),
  ChartFrame: (p) => (
    <ChartFrame aria-label="c" height={100} {...p}>
      {() => null}
    </ChartFrame>
  ),
};

describe.each(Object.entries(charts))("%s", (_, chart) => {
  it("draws around what isn't a number, without a warning", () => {
    const warned = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(chart({}));
    const shell = container.querySelector(".ct-chart");
    if (shell) fireEvent.keyDown(shell, { key: "End" });
    expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    expect(warned).not.toHaveBeenCalled();
    warned.mockRestore();
  });

  it("passes ref, id, class, style and the rest on to its element", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      chart({ ref, id: "x", className: "mine", style: { opacity: 0.5 }, "data-a": "b" }),
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.id).toBe("x");
    expect(root.classList).toContain("mine");
    expect(root.classList.length).toBeGreaterThan(1);
    expect(root.style.opacity).toBe("0.5");
    expect(root.dataset.a).toBe("b");
  });
});

describe("LineChart", () => {
  it("keeps zero in view when everything is below it", () => {
    render(<LineChart aria-label="c" data={points(-5, -8)} x={x} y={y} />);
    expect(Math.max(...ticks())).toBe(0);
  });
  it("stays zoomed in when a day is missing", () => {
    render(
      <LineChart aria-label="c" data={points(10000, 10100, null)} x={x} y={y} isZoomed />,
    );
    expect(Math.min(...ticks())).toBeGreaterThan(9000);
  });
  it("draws a line in several colours whatever its key is", () => {
    const { container } = render(
      <LineChart
        aria-label="c"
        data={points(1, 2)}
        x={x}
        series={[{ key: "my (key)", label: "Mine", y, colorAt: () => "red" }]}
      />,
    );
    const id = container.querySelector("linearGradient")!.id;
    expect(id).not.toMatch(/[ ()]/);
    expect(container.querySelector(".ct-line")!.getAttribute("stroke")).toBe(
      `url(#${id})`,
    );
  });
  it("writes dates in the app's language", () => {
    render(
      <UIProvider locale="de-DE">
        <LineChart aria-label="c" data={points(1, 2)} x={x} y={y} />
      </UIProvider>,
    );
    fireEvent.keyDown(screen.getByRole("group"), { key: "Home" });
    expect(screen.getByRole("status").textContent).toBe("1.1.2027: 1");
  });
  it("marks a value with nothing on either side", () => {
    const { container } = render(
      <LineChart aria-label="c" data={points(1, null, 3, 4)} x={x} y={y} />,
    );
    expect(container.querySelectorAll(".ct-line-dot")).toHaveLength(1);
  });
  it("makes room for long amounts", () => {
    const { container } = render(
      <LineChart
        aria-label="c"
        data={points(1e9, 2e9)}
        x={x}
        y={y}
        formatY={(v) => `$${v.toLocaleString("en-US")}`}
      />,
    );
    const left = /translate\((\d+)/.exec(
      container.querySelector(".visx-group")!.getAttribute("transform")!,
    )![1];
    expect(Number(left)).toBeGreaterThan(90);
  });
});

describe("reading with the keyboard", () => {
  const chart = <LineChart aria-label="c" data={points(1, 2, 3)} x={x} y={y} />;
  it("leaves the browser's own shortcuts alone", () => {
    render(chart);
    const group = screen.getByRole("group");
    expect(fireEvent.keyDown(group, { key: "ArrowLeft", altKey: true })).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("");
    expect(fireEvent.keyDown(group, { key: "ArrowLeft" })).toBe(false);
    expect(screen.getByRole("status").textContent).toContain(": 3");
  });
  it("runs the app's own handlers as well", () => {
    const [onKeyDown, onBlur] = [vi.fn(), vi.fn()];
    render(
      <LineChart
        aria-label="c"
        data={points(1, 2)}
        x={x}
        y={y}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
      />,
    );
    const group = screen.getByRole("group");
    fireEvent.keyDown(group, { key: "Home" });
    fireEvent.blur(group);
    expect([onKeyDown.mock.calls.length, onBlur.mock.calls.length]).toEqual([1, 1]);
    expect(screen.getByRole("status").textContent).toBe("");
  });
  it("is no stop for the Tab key when there is nothing to read", () => {
    render(<LineChart aria-label="Empty" data={[]} x={x} y={y} />);
    const group = screen.getByRole("group", { name: "Empty" });
    expect(group.hasAttribute("tabindex")).toBe(false);
  });
});

describe("BarChart", () => {
  it("centres the names under their bars", () => {
    const { container } = render(
      <BarChart aria-label="c" data={points(1, 2)} x={k} y={y} />,
    );
    for (const text of container.querySelectorAll(".visx-axis-bottom text"))
      expect(text.getAttribute("text-anchor")).toBe("middle");
  });
  it("still shows a small part of a stack", () => {
    const { container } = render(
      <BarChart
        aria-label="c"
        data={points(1000)}
        x={k}
        layout="stacked"
        series={[
          { key: "a", label: "A", y },
          { key: "b", label: "B", y: () => 5 },
        ]}
      />,
    );
    const small = container.querySelectorAll(".ct-bar")[1]!;
    expect(Number(small.getAttribute("height"))).toBeGreaterThan(0.5);
  });
  it("leaves a series without a name out of the legend", () => {
    const { container } = render(
      <BarChart
        aria-label="c"
        data={points(1)}
        x={k}
        y={y}
        line={{ key: "l", label: "Budget", y }}
      />,
    );
    expect(container.querySelectorAll(".ct-chart-legend__item")).toHaveLength(1);
  });
});

it("a donut of nine at most eight never hides one name", () => {
  const data = Array.from({ length: 9 }, (_, i) => ({ label: `c${i}`, value: 9 - i }));
  render(<DonutChart aria-label="c" data={data} maxSlices={8} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(8);
  expect(screen.getAllByRole("listitem").at(-1)!.textContent).toContain("Other3");
});

it("counts a target of nothing as a target", () => {
  render(<BarList aria-label="c" data={[{ label: "Food", value: 50, target: 0 }]} />);
  expect(screen.getByRole("listitem").textContent).toContain("of 0, 50 over");
});

describe("CalendarHeatmap", () => {
  it("never gets so dark that the numbers can't be read", () => {
    const { container } = render(
      <CalendarHeatmap aria-label="c" month="2027-01" data={{ "2027-01-01": 5 }} />,
    );
    const cell = container.querySelector<HTMLElement>("[data-filled] > div")!;
    expect(parseInt(cell.style.getPropertyValue("--ct-strength"))).toBe(40);
  });
  it("starts the week where the language does, or where you say", () => {
    const first = () => screen.getAllByRole("columnheader")[0]!.getAttribute("abbr");
    const heat = (props: object) => (
      <CalendarHeatmap
        aria-label="c"
        month="2027-01"
        data={{ "2027-01-01": 5 }}
        {...props}
      />
    );
    render(<UIProvider locale="de-DE">{heat({})}</UIProvider>);
    expect(first()).toBe("Montag");
    const cells = screen.getAllByRole("cell");
    expect(cells.findIndex((c) => c.textContent?.startsWith("1"))).toBe(4);
    cleanup();
    render(heat({ firstDayOfWeek: "sat" }));
    expect(first()).toBe("Saturday");
  });
  it("still says the amount when only the shade shows it", () => {
    render(
      <CalendarHeatmap
        aria-label="c"
        month="2027-01"
        data={{ "2027-01-01": 5 }}
        showValue={false}
        formatValue={(v) => `${v} sets`}
      />,
    );
    expect(screen.getByRole("cell", { name: /^1 ?5 sets$/ })).toBeTruthy();
  });
});

it("hides an unnamed frame from screen readers", () => {
  const { container } = render(<ChartFrame height={50}>{() => null}</ChartFrame>);
  expect(screen.queryByRole("img")).toBeNull();
  expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
});

it("lists every value for people who can't point or use arrow keys", () => {
  render(
    <Treemap
      aria-label="Holdings"
      data={[
        { label: "VTI", value: 60 },
        { label: "BND", value: 40 },
      ]}
    />,
  );
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
    "VTI: Value 60, Share 60.0%",
    "BND: Value 40, Share 40.0%",
  ]);
});

it("says the parts and the total in your own words", () => {
  const data = Array.from({ length: 12 }, (_, i) => ({ label: `P${i}`, value: 12 - i }));
  render(
    <UIProvider strings={{ otherLabel: "Overig", totalLabel: "Totaal" }}>
      <DonutChart aria-label="c" data={data} />
    </UIProvider>,
  );
  expect(screen.getAllByText("Overig").length).toBeGreaterThan(0);
  expect(screen.getAllByText("Totaal").length).toBeGreaterThan(0);
});
