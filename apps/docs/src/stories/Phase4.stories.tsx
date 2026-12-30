import type { Meta, StoryObj } from "@storybook/react";
import { Card, Grid, Stat } from "@longplay/cartridge";
import { ChartFrame, LineChart, BarChart, Sparkline } from "@longplay/cartridge/charts";

const meta: Meta = {
  title: "Phase 4 / Charts",
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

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

export const LineChartSingleSeries: Story = {
  name: "LineChart / Single series",
  render: () => (
    <div style={{ maxWidth: 640 }}>
      <LineChart
        data={lineData}
        x={(d) => d.date}
        y={(d) => d.value}
        height={240}
        aria-label="Monthly revenue"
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
        aria-label="Revenue vs costs"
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
        aria-label="Monthly sales"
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
        aria-label="Monthly sales with a gap"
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
        aria-label="Quarterly breakdown"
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
        aria-label="Trend"
      />
    </div>
  ),
};

export const StatBasic: Story = {
  name: "Stat / In a card",
  render: () => (
    <Card>
      <Grid columns={3}>
        <Stat
          label="Revenue"
          value="$42,800"
          delta="12% this month"
          direction="up"
          tone="success"
        />
        <Stat
          label="Expenses"
          value="$18,200"
          delta="3% this month"
          direction="down"
          tone="danger"
        />
        <Stat label="Users" value="1,284" description="No change" />
      </Grid>
    </Card>
  ),
};

export const StatWithSparkline: Story = {
  name: "Stat / With a sparkline",
  render: () => (
    <Card>
      <Stat
        label="Net worth"
        value="$142,300"
        delta="4% this year"
        direction="up"
        tone="success"
      >
        <Sparkline
          aria-label="Net worth"
          data={sparkData}
          x={(d) => d.date}
          y={(d) => d.v}
          showArea
        />
      </Stat>
    </Card>
  ),
};

export const ChartFrameRaw: Story = {
  name: "ChartFrame / Raw render prop",
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <ChartFrame height={160} aria-label="Raw frame">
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
