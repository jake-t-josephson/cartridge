import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  BarList, CalendarHeatmap, ComboChart, DonutChart, LineChart, Treemap, WaterfallChart,
} from "@jake-t-josephson/cartridge/charts";

const meta: Meta = {
  title: "Phase 4 / Finance charts",
  parameters: { layout: "padded" },
  // Storybook's page stays light, so paint the surface these sit on in the app.
  decorators: [(Story) => <div style={{ background: "var(--ct-surface)", padding: 16 }}><Story /></div>],
};
export default meta;
type Story = StoryObj;

const usd = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD" });
const monthName = (m: string) => new Date(`${m}-01T00:00`).toLocaleDateString("en-US", { month: "short" });
const monthTitle = (m: string) => new Date(`${m}-01T00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });

const flow = Array.from({ length: 12 }, (_, i) => ({
  month: `2026-${String(i + 1).padStart(2, "0")}`,
  income: 6200 + (i % 3) * 400,
  spending: 4300 + Math.round(Math.sin(i) * 900) + (i === 11 ? 2600 : 0),
  budget: i < 6 ? 4800 : 5200,
}));
const pace = Array.from({ length: 31 }, (_, i) => ({
  day: new Date(2026, 11, i + 1),
  now: Math.round(150 * i + Math.sin(i) * 120 + 200),
  last: 170 * i + 100,
}));

export const LineCompared: Story = {
  name: "LineChart / Compared with last month",
  render: () => (
    <LineChart
      data={pace}
      x={(d) => d.day}
      area
      label="Spending so far"
      series={[
        { key: "now", label: "This month", y: (d) => d.now },
        { key: "last", label: "Last month", y: (d) => d.last, dashed: true, color: "var(--ct-fg-muted)" },
      ]}
      formatX={(d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
      formatY={usd}
      formatValue={cents}
    />
  ),
};

export const ComboNet: Story = {
  name: "ComboChart / Income, spending and net",
  render: () => (
    <ComboChart
      data={flow}
      x={(d) => d.month}
      bars={[
        { key: "in", label: "Income", y: (d) => d.income },
        { key: "out", label: "Spending", y: (d) => d.spending },
      ]}
      line={{ key: "net", label: "Net", y: (d) => d.income - d.spending }}
      label="Income and spending by month"
      formatX={monthName}
      formatTitle={monthTitle}
      formatY={usd}
    />
  ),
};

function Budget() {
  const [month, setMonth] = useState("2026-12");
  return (
    <ComboChart
      data={flow}
      x={(d) => d.month}
      bars={[{ key: "out", label: "Spending", y: (d) => d.spending }]}
      line={{ key: "budget", label: "Budget", y: (d) => d.budget }}
      step
      selected={month}
      onSelect={setMonth}
      label="Spending against budget"
      formatX={monthName}
      formatTitle={monthTitle}
      formatY={usd}
    />
  );
}
export const ComboBudget: Story = { name: "ComboChart / Selectable, with budget steps", render: () => <Budget /> };

export const Donut: Story = {
  name: "DonutChart / Spending by category",
  render: () => (
    <DonutChart
      label="Spending by category"
      centerLabel="Spent"
      formatValue={usd}
      data={[
        { label: "Rent & utilities", value: 1850 }, { label: "Food & drink", value: 940 },
        { label: "Shopping", value: 610 }, { label: "Travel", value: 420 }, { label: "Transport", value: 260 },
        { label: "Health", value: 180 }, { label: "Entertainment", value: 90 }, { label: "Fees", value: 22 },
        { label: "Gifts", value: 15 },
      ]}
    />
  ),
};

export const BarListBudgets: Story = {
  name: "BarList / Budgets",
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <BarList
        label="Budgets"
        formatValue={usd}
        data={[
          { label: "Food & drink", value: 940, target: 800 }, { label: "Shopping", value: 310, target: 500 },
          { label: "Transport", value: 260, target: 260 }, { label: "Entertainment", value: 90, target: 200 },
        ]}
      />
    </div>
  ),
};

export const Waterfall: Story = {
  name: "WaterfallChart / Where income went",
  render: () => (
    <WaterfallChart
      label="Where income went"
      formatY={usd}
      data={[
        { label: "Income", value: 6600 }, { label: "Rent & utilities", value: -1850 },
        { label: "Food & drink", value: -940 }, { label: "Shopping", value: -610 },
        { label: "Everything else", value: -987 }, { label: "Left over", isTotal: true },
      ]}
    />
  ),
};

export const TreemapHoldings: Story = {
  name: "Treemap / Holdings",
  render: () => (
    <Treemap
      label="Holdings by value and gain"
      formatValue={usd}
      data={[
        { key: "vti", label: "VTI", value: 42000, change: 0.18 }, { key: "vxus", label: "VXUS", value: 18000, change: 0.06 },
        { key: "bnd", label: "BND", value: 12000, change: -0.03 }, { key: "aapl", label: "AAPL", value: 8200, change: 0.41 },
        { key: "tsla", label: "TSLA", value: 3100, change: -0.22 }, { key: "cash", label: "Cash", value: 2400, change: null },
        { key: "x", label: "XYZ", value: 300, change: 0 },
      ]}
    />
  ),
};

export const Calendar: Story = {
  name: "CalendarHeatmap / Spending by day",
  render: () => (
    <div style={{ maxWidth: 640 }}>
      <CalendarHeatmap
        month="2026-12"
        today="2026-12-25"
        label="Spending by day in December 2026"
        formatValue={usd}
        values={Object.fromEntries(
          Array.from({ length: 25 }, (_, i) => [`2026-12-${String(i + 1).padStart(2, "0")}`, i === 0 ? 1850 : (i * 37) % 210]),
        )}
      />
    </div>
  ),
};
