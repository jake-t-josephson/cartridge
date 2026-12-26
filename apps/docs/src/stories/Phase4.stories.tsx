import type { Meta, StoryObj } from "@storybook/react";
import {
  ChartFrame,
  LineChart,
  BarChart,
  Sparkline,
  StatTile,
} from "@longplay/cartridge/charts";

const meta: Meta = {
  title: "Phase 4 / Charts",
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

// ─── Sample data ────────────────────────────────────────────────────────────

const lineData = Array.from({ length: 12 }, (_, i) => ({
  date: new Date(2024, i, 1),
  value: 1200 + Math.sin(i * 0.6) * 300 + i * 80,
  value2: 900 + Math.cos(i * 0.6) * 200 + i * 50,
}));

const barData = [
  { month: "Jan", sales: 420 },
  { month: "Feb", sales: 380 },
  { month: "Mar", sales: 510 },
  { month: "Apr", sales: 490 },
  { month: "May", sales: 620 },
  { month: "Jun", sales: 740 },
];

const stackedData = [
  { month: "Q1", income: 8200, expenses: 5100, savings: 3100 },
  { month: "Q2", income: 9100, expenses: 5400, savings: 3700 },
  { month: "Q3", income: 8800, expenses: 4900, savings: 3900 },
  { month: "Q4", income: 10200, expenses: 5800, savings: 4400 },
];

const sparkData = Array.from({ length: 24 }, (_, i) => ({
  date: new Date(2024, 0, i + 1),
  v: 100 + Math.sin(i * 0.4) * 20 + i * 2,
}));

// ─── Stories ────────────────────────────────────────────────────────────────

export const LineChartSingleSeries: Story = {
  name: "LineChart / Single series",
  render: () => (
    <div style={{ maxWidth: 640 }}>
      <LineChart
        data={lineData}
        x={(d) => d.date}
        y={(d) => d.value}
        height={240}
        label="Monthly revenue"
        formatY={(v) => `$${(v / 1000).toFixed(1)}k`}
      />
    </div>
  ),
};

export const LineChartAreaMulti: Story = {
  name: "LineChart / Multi-series with area",
  render: () => (
    <div style={{ maxWidth: 640 }}>
      <LineChart
        data={lineData}
        x={(d) => d.date}
        showArea
        series={[
          { key: "value", label: "Revenue", y: (d) => d.value },
          { key: "value2", label: "Costs", y: (d) => d.value2 },
        ]}
        height={240}
        label="Revenue vs costs"
        formatY={(v) => `$${(v / 1000).toFixed(1)}k`}
      />
    </div>
  ),
};

export const BarChartStory: Story = {
  name: "BarChart / Default",
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <BarChart
        data={barData}
        x={(d) => d.month}
        y={(d) => d.sales}
        height={220}
        label="Monthly sales"
        formatY={(v) => `$${v}`}
      />
    </div>
  ),
};

export const BarChartGap: Story = {
  name: "BarChart / Missing month",
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <BarChart
        data={barData}
        x={(d) => d.month}
        y={(d) => (d.month === "Apr" ? null : d.sales)}
        height={220}
        label="Monthly sales with a gap"
      />
    </div>
  ),
};

export const StackedBarChartStory: Story = {
  name: "BarChart / Stacked",
  render: () => (
    <div style={{ maxWidth: 560 }}>
      <BarChart
        layout="stacked"
        data={stackedData}
        x={(d) => d.month}
        series={[
          { key: "income", label: "Income", y: (d) => d.income },
          { key: "expenses", label: "Expenses", y: (d) => d.expenses },
          { key: "savings", label: "Savings", y: (d) => d.savings },
        ]}
        height={240}
        label="Quarterly breakdown"
        formatY={(v) => `$${(v / 1000).toFixed(0)}k`}
      />
    </div>
  ),
};

export const SparklineStory: Story = {
  name: "Sparkline / Default",
  render: () => (
    <div style={{ maxWidth: 160 }}>
      <Sparkline
        data={sparkData}
        x={(d) => d.date}
        y={(d) => d.v}
        height={48}
        label="Trend"
      />
    </div>
  ),
};

export const StatTileBasic: Story = {
  name: "StatTile / Basic",
  render: () => (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <StatTile label="Revenue" value="$42,800" delta="+12%" direction="up" tone="success" />
      <StatTile label="Expenses" value="$18,200" delta="-3%" direction="down" tone="danger" />
      <StatTile label="Users" value="1,284" delta="No change" direction="flat" />
    </div>
  ),
};

export const StatTileWithSparkline: Story = {
  name: "StatTile / With sparkline",
  render: () => (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <StatTile
        label="Revenue"
        value="$42,800"
        delta="+12%"
        direction="up" tone="success"
        sparkline={{
          data: sparkData,
          x: (d: { date: Date; v: number }) => d.date,
          y: (d: { date: Date; v: number }) => d.v,
        }}
      />
      <StatTile
        label="Expenses"
        value="$18,200"
        delta="-3%"
        direction="down" tone="danger"
        sparkline={{
          data: sparkData.map((d) => ({ ...d, v: d.v * 0.6 })),
          x: (d: { date: Date; v: number }) => d.date,
          y: (d: { date: Date; v: number }) => d.v,
        }}
      />
    </div>
  ),
};

export const ChartFrameRaw: Story = {
  name: "ChartFrame / Raw render prop",
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <ChartFrame height={160} label="Raw frame">
        {({ innerWidth, innerHeight, margin }) => (
          <g transform={`translate(${margin.left},${margin.top})`}>
            <rect
              width={innerWidth}
              height={innerHeight}
              fill="var(--ct-chart-1)"
              opacity={0.15}
              rx={4}
            />
            <text
              x={innerWidth / 2}
              y={innerHeight / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--ct-chart-1)"
              fontSize={14}
            >
              {innerWidth} × {innerHeight}
            </text>
          </g>
        )}
      </ChartFrame>
    </div>
  ),
};
