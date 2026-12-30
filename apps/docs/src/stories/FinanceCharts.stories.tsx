import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  BarChart,
  BarList,
  CalendarHeatmap,
  DonutChart,
  LineChart,
  Treemap,
  WaterfallChart,
} from "@longplay/cartridge/charts";

const meta: Meta = {
  title: "Phase 4 / Finance charts",
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

const usd = (v: number) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const cents = (v: number) =>
  v.toLocaleString("en-US", { style: "currency", currency: "USD" });
const monthName = (m: string) =>
  new Date(`${m}-01T00:00`).toLocaleDateString("en-US", { month: "short" });
const monthTitle = (m: string) =>
  new Date(`${m}-01T00:00`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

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
      showArea
      aria-label="Spending so far"
      series={[
        { key: "now", label: "This month", y: (d) => d.now },
        {
          key: "last",
          label: "Last month",
          y: (d) => d.last,
          isDashed: true,
          color: "var(--ct-fg-muted)",
        },
      ]}
      formatX={(d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
      formatY={usd}
      formatValue={cents}
    />
  ),
};

export const ComboNet: Story = {
  name: "BarChart / Income, spending and net",
  render: () => (
    <BarChart
      data={flow}
      x={(d) => d.month}
      series={[
        { key: "in", label: "Income", y: (d) => d.income },
        { key: "out", label: "Spending", y: (d) => d.spending },
      ]}
      line={{ key: "net", label: "Net", y: (d) => d.income - d.spending }}
      aria-label="Income and spending by month"
      formatX={monthName}
      formatTitle={monthTitle}
      formatY={usd}
    />
  ),
};

function Budget() {
  const [month, setMonth] = useState("2026-12");
  return (
    <BarChart
      data={flow}
      x={(d) => d.month}
      series={[{ key: "out", label: "Spending", y: (d) => d.spending }]}
      line={{ key: "budget", label: "Budget", y: (d) => d.budget }}
      isStepped
      selectedKey={month}
      onSelectionChange={setMonth}
      aria-label="Spending against budget"
      formatX={monthName}
      formatTitle={monthTitle}
      formatY={usd}
    />
  );
}
export const ComboBudget: Story = {
  name: "BarChart / Selectable, with budget steps",
  render: () => <Budget />,
};

export const Donut: Story = {
  name: "DonutChart / Spending by category",
  render: () => (
    <DonutChart
      aria-label="Spending by category"
      centerLabel="Spent"
      formatValue={usd}
      data={[
        { label: "Rent & utilities", value: 1850 },
        { label: "Food & drink", value: 940 },
        { label: "Shopping", value: 610 },
        { label: "Travel", value: 420 },
        { label: "Transport", value: 260 },
        { label: "Health", value: 180 },
        { label: "Entertainment", value: 90 },
        { label: "Fees", value: 22 },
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
        aria-label="Budgets"
        formatValue={usd}
        data={[
          { label: "Food & drink", value: 940, target: 800 },
          { label: "Shopping", value: 310, target: 500 },
          { label: "Transport", value: 260, target: 260 },
          { label: "Entertainment", value: 90, target: 200 },
        ]}
      />
    </div>
  ),
};

export const Waterfall: Story = {
  name: "WaterfallChart / Where income went",
  render: () => (
    <WaterfallChart
      aria-label="Where income went"
      formatY={usd}
      data={[
        { label: "Income", value: 6600 },
        { label: "Rent & utilities", value: -1850 },
        { label: "Food & drink", value: -940 },
        { label: "Shopping", value: -610 },
        { label: "Everything else", value: -987 },
        { label: "Left over", isTotal: true },
      ]}
    />
  ),
};

export const TreemapHoldings: Story = {
  name: "Treemap / Holdings",
  render: () => (
    <Treemap
      aria-label="Holdings by value and gain"
      formatValue={usd}
      data={[
        { label: "VTI", value: 42000, change: 0.18 },
        { label: "VXUS", value: 18000, change: 0.06 },
        { label: "BND", value: 12000, change: -0.03 },
        { label: "AAPL", value: 8200, change: 0.41 },
        { label: "TSLA", value: 3100, change: -0.22 },
        { label: "Cash", value: 2400, change: null },
        { label: "XYZ", value: 300, change: 0 },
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
        aria-label="Spending by day in December 2026"
        formatValue={usd}
        data={Object.fromEntries(
          Array.from({ length: 25 }, (_, i) => [
            `2026-12-${String(i + 1).padStart(2, "0")}`,
            i === 0 ? 1850 : (i * 37) % 210,
          ]),
        )}
      />
    </div>
  ),
};
