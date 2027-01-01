import { useState } from "react";
import {
  Button,
  Card,
  Grid,
  Meter,
  Page,
  Stack,
  Stat,
  ToggleButton,
  ToggleGroup,
} from "@longplay/cartridge";
import { BarChart, BarList } from "@longplay/cartridge/charts";

const money = (amount: number) =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const monthName = (month: string) =>
  new Date(`${month}-01T12:00`).toLocaleDateString("en-US", { month: "short" });

const MONTHS = [
  { month: "2026-07", spent: 2140, budget: 2400 },
  { month: "2026-08", spent: 2610, budget: 2400 },
  { month: "2026-09", spent: 2050, budget: 2400 },
  { month: "2026-10", spent: 2290, budget: 2500 },
  { month: "2026-11", spent: 2470, budget: 2500 },
  { month: "2026-12", spent: 1830, budget: 2500 },
];

const BUDGETS = [
  { id: "food", label: "Food", spent: 520, limit: 600 },
  { id: "home", label: "Home", spent: 890, limit: 900 },
  { id: "travel", label: "Travel", spent: 240, limit: 200 },
];

const SHOPS = [
  { id: "grocer", label: "Green Grocer", value: 310 },
  { id: "water", label: "City Water", value: 120 },
  { id: "coffee", label: "Corner Coffee", value: 64 },
];

const toneOf = (part: number) =>
  part > 1 ? "danger" : part > 0.95 ? "warning" : "success";

/** An overview: headline numbers, a chart that picks the month, budgets and a ranking. */
export default function Dashboard() {
  const [month, setMonth] = useState("2026-12");
  const [span, setSpan] = useState<string | null>("6");
  const shown = MONTHS.slice(-Number(span));
  const picked = MONTHS.find((row) => row.month === month)!;
  const left = picked.budget - picked.spent;

  return (
    <Page title="Spending" actions={<Button variant="outline">Export</Button>}>
      <Card>
        <Grid columns={3}>
          <Stat label="Spent" value={money(picked.spent)} isSensitive />
          <Stat label="Budget" value={money(picked.budget)} isSensitive />
          <Stat
            label={left < 0 ? "Over" : "Left"}
            value={money(Math.abs(left))}
            tone={left < 0 ? "danger" : "success"}
            isSensitive
          />
        </Grid>
      </Card>
      <Card
        title="By month"
        actions={
          <ToggleGroup
            aria-label="Months to show"
            size="sm"
            value={span}
            onChange={(next) => {
              if (!next) return;
              setSpan(String(next));
              const visible = MONTHS.slice(-Number(next));
              if (!visible.some((row) => row.month === month))
                setMonth(visible.at(-1)!.month);
            }}
          >
            <ToggleButton id="3">3 months</ToggleButton>
            <ToggleButton id="6">6 months</ToggleButton>
          </ToggleGroup>
        }
      >
        <BarChart
          aria-label="Spending by month"
          data={shown}
          x={(row) => row.month}
          series={[{ key: "spent", label: "Spent", y: (row) => row.spent }]}
          line={{ key: "budget", label: "Budget", y: (row) => row.budget }}
          isStepped
          selectedKey={month}
          onSelectionChange={setMonth}
          formatX={monthName}
          formatY={money}
          isSensitive
        />
      </Card>
      <Grid columns="main-side">
        <Card title="Budgets">
          <Stack>
            {BUDGETS.map(({ id, label, spent, limit }) => (
              <Meter
                key={id}
                label={label}
                value={spent}
                maxValue={limit}
                valueLabel={`${money(spent)} of ${money(limit)}`}
                tone={toneOf(spent / limit)}
                isSensitive
              />
            ))}
          </Stack>
        </Card>
        <Card title="Biggest shops">
          <BarList
            aria-label="Biggest shops"
            data={SHOPS}
            formatValue={money}
            isSensitive
          />
        </Card>
      </Grid>
    </Page>
  );
}
