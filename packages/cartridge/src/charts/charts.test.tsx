import { renderToStaticMarkup as html } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  BarChart,
  BarList,
  CalendarHeatmap,
  DonutChart,
  LineChart,
  Treemap,
  WaterfallChart,
} from ".";
import { donutSlices } from "./donut-chart/donut-chart";
import { monthGrid } from "./_utils/month-grid";
import { domainWithZero, nearestIndex, thinLabels } from "./_utils/scales";
import { squarify } from "./_utils/squarify";
import { waterfallBars } from "./_utils/waterfall";

describe("scales", () => {
  it("always includes zero, with room for negatives", () => {
    expect(domainWithZero([10, 100])[0]).toBe(0);
    expect(domainWithZero([-50, 100])[0]).toBeLessThan(-50);
    expect(domainWithZero([])).toEqual([0, 1]);
  });
  it("thins labels but keeps the last", () => {
    const months = Array.from({ length: 24 }, (_, i) => i);
    expect(thinLabels(months, 480)).toHaveLength(8);
    expect(thinLabels(months, 480).at(-1)).toBe(23);
    expect(thinLabels(months, 5000)).toHaveLength(24);
  });
  it("finds the nearest point", () => expect(nearestIndex([0, 50, 100], 70)).toBe(1));
});

describe("squarify", () => {
  const tiles = squarify([5, 0, 60, 25, 10, -3], 400, 200);
  it("fills the box in proportion and skips empty values", () => {
    expect(tiles.map((t) => t.index).sort()).toEqual([0, 2, 3, 4]);
    expect(tiles.reduce((s, t) => s + t.width * t.height, 0)).toBeCloseTo(80000);
    const big = tiles.find((t) => t.index === 2)!;
    expect(big.width * big.height).toBeCloseTo(48000);
  });
  it("stays inside the box without overlaps", () => {
    for (const a of tiles) {
      expect(a.x + a.width).toBeLessThanOrEqual(400.001);
      expect(a.y + a.height).toBeLessThanOrEqual(200.001);
      for (const b of tiles) {
        if (a === b) continue;
        const w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
        const h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
        expect(Math.min(w, h)).toBeLessThan(0.001);
      }
    }
  });
  it("handles nothing to show", () => expect(squarify([], 100, 100)).toEqual([]));
});

it("waterfall bars float from the running total", () => {
  const bars = waterfallBars([
    { label: "In", value: 100 },
    { label: "Out", value: -130 },
    { label: "Left", isTotal: true },
  ]);
  expect(bars.map((b) => [b.kind, b.start, b.end])).toEqual([
    ["up", 0, 100],
    ["down", 100, -30],
    ["total", 0, -30],
  ]);
});

it("month grid pads whole weeks", () => {
  const dec = monthGrid("2026-12");
  expect(dec[0]!.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
  expect(dec.flat().filter(Boolean)).toHaveLength(31);
  expect(dec.every((w) => w.length === 7)).toBe(true);
  expect(monthGrid("2028-02").flat().filter(Boolean)).toHaveLength(29);
});

describe("donutSlices", () => {
  const nine = Array.from({ length: 9 }, (_, i) => ({ label: `c${i}`, value: 9 - i }));
  it("folds the tail into Other without losing any of the total", () => {
    const s = donutSlices(nine, 6);
    expect(s.map((d) => d.label).at(-1)).toBe("Other");
    expect(s.reduce((t, d) => t + d.value, 0)).toBe(45);
  });
  it("never folds a single slice, and drops refunds", () => {
    expect(donutSlices(nine.slice(0, 7), 6)).toHaveLength(7);
    expect(
      donutSlices(
        [
          { label: "a", value: 1 },
          { label: "b", value: -1 },
        ],
        6,
      ),
    ).toHaveLength(1);
  });
});

describe("markup", () => {
  const months = [
    { m: "2026-11", a: 10, b: -5 },
    { m: "2026-12", a: 20, b: 5 },
  ];
  it("shows a legend only when there is something to tell apart", () => {
    const x = (d: (typeof months)[0]) => new Date(`${d.m}-01T00:00`);
    expect(
      html(<LineChart aria-label="Spending" data={months} x={x} y={(d) => d.a} />),
    ).not.toContain("ct-chart-legend");
    const two = [
      { key: "a", label: "This year", y: () => 1 },
      { key: "b", label: "Last year", y: () => 2, isDashed: true },
    ];
    expect(
      html(<LineChart aria-label="Spending" data={months} x={x} series={two} />),
    ).toContain("Last year");
  });
  it("labels the last value, not the days still to come", () => {
    const out = html(
      <LineChart
        aria-label="Spending"
        showAxes={false}
        data={[...months, { m: "2027-01", a: null, b: 0 }]}
        x={(d) => new Date(`${d.m}-01T00:00`)}
        series={[
          {
            key: "a",
            label: "Spent",
            y: (d) => d.a,
            colorAt: (d) => (d.a === 20 ? "red" : "green"),
            callout: { label: "$10 under", tone: "success" },
          },
        ]}
      />,
    );
    expect(out).toContain("$10 under");
    expect(out.match(/<stop/g)).toHaveLength(2);
    expect(out).toContain('class="ct-line-end" style="--ct-swatch:red"');
    expect(out).not.toContain("ct-chart-axis");
  });
  it("draws negative bars with a positive height", () => {
    const out = html(
      <BarChart
        aria-label="Net"
        data={months}
        x={(d) => d.m}
        series={[{ key: "b", label: "Net", y: (d) => d.b }]}
      />,
    );
    expect(out).not.toContain('height="-');
    expect(out).toContain("ct-chart-zero");
  });
  it("says how far over a target a row is", () => {
    expect(
      html(
        <BarList
          aria-label="Budgets"
          data={[{ label: "Food", value: 120, target: 100 }]}
        />,
      ),
    ).toContain("of 100, 20 over");
  });
  it("renders with no data", () => {
    expect(html(<DonutChart aria-label="Mix" data={[]} />)).not.toContain("NaN");
    expect(html(<Treemap aria-label="x" data={[]} />)).not.toContain("NaN");
    expect(html(<WaterfallChart aria-label="x" data={[]} />)).not.toContain("NaN");
    expect(
      html(<BarChart aria-label="x" data={[]} x={String} series={[]} />),
    ).not.toContain("NaN");
    expect(
      html(<LineChart aria-label="x" data={[]} x={() => new Date()} y={() => 0} />),
    ).not.toContain("NaN");
    expect(html(<BarList aria-label="x" data={[]} />)).not.toContain("NaN");
  });
  it("names the calendar and prints amounts", () => {
    const out = html(
      <CalendarHeatmap
        month="2026-12"
        aria-label="Spending by day"
        values={{ "2026-12-25": 42 }}
      />,
    );
    expect(out).toContain("Spending by day");
    expect(out).toContain(">42<");
    expect(out).not.toContain("<button");
  });

  it("makes only days with an amount pressable, and names them", () => {
    const out = html(
      <CalendarHeatmap
        month="2026-12"
        aria-label="Sets by day"
        values={{ "2026-12-25": 6 }}
        formatValue={(v) => `${v} sets`}
        showValue={false}
        onAction={() => {}}
      />,
    );
    expect(out.match(/<button/g)).toHaveLength(1);
    expect(out).toContain("Friday, December 25, 6 sets");
    expect(out).not.toContain(">6 sets<");
  });
});

it("a donut fills only its part of a bigger total", () => {
  const slices = [{ label: "Rent", value: 25 }];
  const part = html(<DonutChart aria-label="Budget" data={slices} total={100} />);
  expect(part).toContain("ct-donut__track");
  expect(part).toContain("25%");
  const over = html(
    <DonutChart aria-label="Budget" data={slices} total={10} showList={false} />,
  );
  expect(over).not.toContain("ct-donut__track");
  expect(over).not.toContain("ct-donut__list");
});
