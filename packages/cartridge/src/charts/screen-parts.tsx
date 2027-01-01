import type { ReactNode } from "react";
import { useLocale } from "react-aria-components";
import { type ScreenParts, definePart } from "../screen/part";
import { BarChart } from "./bar-chart";
import { BarList } from "./bar-list";
import { DonutChart } from "./donut-chart";
import { LineChart } from "./line-chart";

const name = {
  type: "string",
  minLength: 1,
  maxLength: 200,
  description: "What the chart shows, for people who can't see it",
} as const;
const label = { type: "string", minLength: 1, maxLength: 60 } as const;
const isSensitive = {
  type: "boolean",
  description: "True for amounts of money, so they can be hidden",
} as const;
const currency = {
  type: "string",
  format: "currency",
  description: 'For amounts of money, such as "USD". Leave it out for anything else',
} as const;
const parts = {
  type: "object",
  properties: {
    "aria-label": name,
    data: {
      type: "array",
      minItems: 1,
      maxItems: 40,
      items: {
        type: "object",
        properties: { label, value: { type: "number", minimum: 0 } },
        required: ["label", "value"],
      },
    },
    currency,
    isSensitive,
  },
  required: ["aria-label", "data"],
} as const;

const day = (date: string) => {
  const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const sum = (data: { label: string; value: number }[]) => {
  const totals = new Map<string, number>();
  for (const { label, value } of data)
    totals.set(label, (totals.get(label) ?? 0) + value);
  return [...totals].map(([label, value]) => ({ label, value }));
};

interface NumbersProps {
  currency?: string;
  children: (format: (value: number) => string) => ReactNode;
}

function Numbers({ currency, children }: NumbersProps) {
  const { locale } = useLocale();
  const money = currency ? ({ style: "currency", currency } as const) : {};
  const whole = new Intl.NumberFormat(locale, {
    ...money,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const exact = new Intl.NumberFormat(
    locale,
    currency ? money : { maximumFractionDigits: 6 },
  );
  return children((value) => (Number.isInteger(value) ? whole : exact).format(value));
}

/** Charts an agent can put on a `Screen`. Spread them beside `screenParts`. */
export const chartParts: ScreenParts = {
  BarList: definePart({
    description: "A ranking: each thing with a bar. Sort it yourself, biggest first.",
    props: parts,
    render: ({ data, currency, isSensitive = currency !== undefined, ...props }) => (
      <Numbers currency={currency}>
        {(format) => (
          <BarList
            data={sum(data)}
            formatValue={format}
            isSensitive={isSensitive}
            {...props}
          />
        )}
      </Numbers>
    ),
  }),
  BarChart: definePart({
    description: "One number per month, day or group, as columns. Keep the labels short.",
    props: parts,
    render: ({ data, currency, isSensitive = currency !== undefined, ...props }) => (
      <Numbers currency={currency}>
        {(format) => (
          <BarChart
            data={sum(data)}
            x={(d) => d.label}
            y={(d) => d.value}
            formatY={format}
            isSensitive={isSensitive}
            {...props}
          />
        )}
      </Numbers>
    ),
  }),
  DonutChart: definePart({
    description: "The parts of a whole, at most six.",
    props: parts,
    render: ({ data, currency, isSensitive = currency !== undefined, ...props }) => (
      <Numbers currency={currency}>
        {(format) => (
          <DonutChart
            data={sum(data)}
            formatValue={format}
            isSensitive={isSensitive}
            {...props}
          />
        )}
      </Numbers>
    ),
  }),
  LineChart: definePart({
    description: "One number over time, oldest first.",
    props: {
      type: "object",
      properties: {
        "aria-label": name,
        data: {
          type: "array",
          minItems: 2,
          maxItems: 400,
          items: {
            type: "object",
            properties: {
              date: { type: "string", format: "date" },
              value: { type: "number" },
            },
            required: ["date", "value"],
          },
        },
        currency,
        isSensitive,
      },
      required: ["aria-label", "data"],
    },
    render: ({ data, currency, isSensitive = currency !== undefined, ...props }) => (
      <Numbers currency={currency}>
        {(format) => (
          <LineChart
            data={[...data].sort((a, b) => a.date.localeCompare(b.date))}
            x={(d) => day(d.date)}
            y={(d) => d.value}
            formatY={format}
            isSensitive={isSensitive}
            {...props}
          />
        )}
      </Numbers>
    ),
  }),
};
