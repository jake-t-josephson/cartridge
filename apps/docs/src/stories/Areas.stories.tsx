import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { parseDate } from "@internationalized/date";
import {
  Attachment,
  Cell,
  Chat,
  ChatInput,
  ChatMessage,
  Column,
  ComboBox,
  CopyButton,
  DatePicker,
  DateRangePicker,
  FileField,
  InputGroup,
  ListBoxItem,
  Markdown,
  RatingField,
  Row,
  Stack,
  Step,
  Steps,
  Table,
  TableBody,
  TableFooter,
  TableHeader,
  TextField,
} from "@longplay/cartridge";
import { Heatmap, RadarChart, ScatterChart } from "@longplay/cartridge/charts";

const meta: Meta = { title: "Areas" };
export default meta;
type Story = StoryObj;

const log = (what: unknown) => console.log(what);
const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ROWS = ["Food", "Home", "Travel", "Health", "Gifts", "Car", "Books", "Pets"].map(
  (name, i) => ({ id: name, name, amounts: MONTHS.map((_, m) => 120 + i * 35 + m * 12) }),
);

const Spending = (props: { isResizable?: boolean; size?: "sm" | "md" }) => (
  <Table
    aria-label="Spending by month"
    size={props.size}
    maxHeight={280}
    selectionMode={props.isResizable ? "none" : "multiple"}
    defaultSelectedKeys={["Home"]}
    allowsResizing={props.isResizable}
    onResizeEnd={log}
  >
    <TableHeader>
      <Column isRowHeader isPinned id="name" defaultWidth={160}>
        Category
      </Column>
      {MONTHS.map((month) => (
        <Column key={month} id={month} isNumeric>
          {month}
        </Column>
      ))}
    </TableHeader>
    <TableBody items={ROWS}>
      {(row) => (
        <Row>
          <Cell>{row.name}</Cell>
          {row.amounts.map((amount, i) => (
            <Cell key={i} isNumeric>{`$${amount}`}</Cell>
          ))}
        </Row>
      )}
    </TableBody>
    <TableFooter>
      <Row>
        <Cell>Total</Cell>
        {MONTHS.map((month, m) => (
          <Cell key={month} isNumeric>
            {`$${ROWS.reduce((sum, row) => sum + row.amounts[m]!, 0)}`}
          </Cell>
        ))}
      </Row>
    </TableFooter>
  </Table>
);

export const TableTotals: Story = { render: () => <Spending /> };
export const TableResizable: Story = { render: () => <Spending isResizable size="sm" /> };

const PLACES = [
  { name: "Corner", price: 4, rating: 4.1, visits: 30, area: "North" },
  { name: "Station", price: 6, rating: 3.2, visits: 4, area: "South" },
  { name: "Harbor", price: 5, rating: 4.6, visits: 12, area: "North" },
  { name: "Mill", price: 3.5, rating: 3.8, visits: 18, area: "South" },
  { name: "Park", price: 7, rating: 4.4, visits: 7, area: "West" },
];

export const Scatter: Story = {
  render: () => (
    <ScatterChart
      aria-label="Price and rating of coffee bars"
      data={PLACES}
      x={(d) => d.price}
      y={(d) => d.rating}
      area={(d) => d.visits}
      group={(d) => d.area}
      titleX="Price"
      titleY="Rating"
      titleArea="Visits"
      formatTitle={(d) => d.name}
      formatX={(v) => `$${v}`}
    />
  ),
};

export const Radar: Story = {
  render: () => (
    <RadarChart
      aria-label="Sets by muscle group"
      data={[
        { muscle: "Chest", now: 12, before: 9 },
        { muscle: "Back", now: 14, before: 14 },
        { muscle: "Shoulders", now: 8, before: 10 },
        { muscle: "Legs", now: 6, before: 12 },
        { muscle: "Core", now: 5, before: 4 },
        { muscle: "Arms", now: 9, before: 8 },
      ]}
      x={(d) => d.muscle}
      series={[
        { key: "now", label: "This week", y: (d) => d.now },
        { key: "before", label: "Last week", y: (d) => d.before, isDashed: true },
      ]}
      formatValue={(v) => `${v} sets`}
    />
  ),
};

const TIMES = ["Morning", "Noon", "Evening"].flatMap((time, t) =>
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, d) => ({
    day,
    time,
    count: (t * 5 + d * 3) % 8,
  })),
);

export const HeatmapStory: Story = {
  name: "Heatmap",
  render: () => (
    <Stack>
      {[true, false].map((isShown) => (
        <Heatmap
          key={String(isShown)}
          aria-label="Workouts by day and time"
          data={TIMES}
          x={(d) => d.day}
          y={(d) => d.time}
          amount={(d) => d.count}
          showValue={isShown}
          color={isShown ? undefined : "var(--ct-chart-2)"}
        />
      ))}
    </Stack>
  ),
};

const PLAN = [
  <Step key="1" title="Read the page Trip" detail="2 s" isDone />,
  <Step key="2" title="Look up trains" description="Two sites" isPending />,
  <Step key="3" title="Book a table" description="The site is down." tone="danger" />,
  <Step key="4" title="Write the plan" />,
];

export const StepsStory: Story = {
  name: "Steps",
  render: () => (
    <Stack gap="xl">
      <Steps aria-label="Set up" orientation="horizontal">
        <Step title="Your name" isDone onPress={() => log("back")} />
        <Step title="Household" isCurrent />
        <Step title="Bank" />
      </Steps>
      <Steps aria-label="Plan">{PLAN}</Steps>
    </Stack>
  ),
};

export const Sources: Story = {
  render: () => (
    <Chat
      aria-label="Claude"
      footer={
        <ChatInput
          aria-label="Message Claude"
          placeholder="Ask about your trip"
          suggestions={["Which day is quietest?", "Book it for Sunday"]}
          onSubmit={log}
        />
      }
    >
      <ChatMessage isOwn>Is the museum open on Monday?</ChatMessage>
      <ChatMessage
        title="Claude"
        sources={[
          {
            title: "Opening hours",
            href: "https://example.com/hours",
            detail: "example.com",
          },
          {
            title: "Plan a visit",
            href: "https://example.com/visit",
            detail: "example.com",
          },
        ]}
      >
        <Markdown>
          {
            "No, it's **closed on Mondays** [1](https://example.com/hours). Sunday mornings are quiet [2](https://example.com/visit)."
          }
        </Markdown>
      </ChatMessage>
    </Chat>
  ),
};

function Tags() {
  const [tags, setTags] = useState([
    { id: "trip", name: "Trip" },
    { id: "work", name: "Work" },
  ]);
  const [picked, setPicked] = useState(["trip"]);
  return (
    <ComboBox
      label="Tags"
      selectionMode="multiple"
      defaultItems={tags}
      value={picked}
      onChange={(ids) => setPicked(ids.map(String))}
      onCreate={(name) => {
        setTags([...tags, { id: name, name }]);
        setPicked([...picked, name]);
      }}
    >
      {(tag) => <ListBoxItem>{tag.name}</ListBoxItem>}
    </ComboBox>
  );
}

const december = { start: parseDate("2026-12-01"), end: parseDate("2026-12-31") };
const year = { start: parseDate("2026-01-01"), end: parseDate("2026-12-31") };

export const Fields: Story = {
  render: () => (
    <Stack>
      <TextField label="Password" type="password" defaultValue="hush-hush" />
      <TextField label="Password" type="password" size="sm" isDisabled />
      <Tags />
      <DatePicker
        label="Birthday"
        allowsYearPicking
        defaultValue={parseDate("1988-06-14")}
      />
      <DatePicker label="Starts" granularity="minute" />
      <DateRangePicker
        label="Period"
        defaultValue={december}
        presets={[
          { id: "dec", label: "December", value: december },
          { id: "year", label: "All of 2026", value: year },
        ]}
      />
      <RatingField label="Your rating" defaultValue={4} allowsEmpty />
      <RatingField aria-label="Rating" value={3} isReadOnly size="sm" />
      <InputGroup>
        <TextField aria-label="Link" value="https://example.com/join/8f2k" isReadOnly />
        <CopyButton text="https://example.com/join/8f2k" variant="outline" size="md" />
      </InputGroup>
      <CopyButton text="Roof repair" variant="outline">
        Copy summary
      </CopyButton>
    </Stack>
  ),
};

export const Files: Story = {
  render: () => (
    <Stack>
      <FileField
        label="Receipts"
        description="PDF or a photo, 10 MB at most"
        acceptedFileTypes={[".pdf", "image/*"]}
        allowsMultiple
        onChange={log}
      >
        <Attachment title="roof.pdf" detail="2 MB" onRemove={() => log("away")} />
      </FileField>
      <FileField label="Contract" isInvalid errorMessage="Add the contract first" />
      <FileField label="Contract" isDisabled />
    </Stack>
  ),
};
