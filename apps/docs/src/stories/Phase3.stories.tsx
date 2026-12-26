import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  Calendar,
  DatePicker,
  DateRangePicker,
  GridList,
  GridListItem,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Meter,
  Pagination,
  ProgressBar,
  Slider,
  Table,
  TableHeader,
  Column,
  TableBody,
  Row,
  Cell,
  Tree,
  TreeItem,
} from "@longplay/cartridge";
import { parseDate } from "@internationalized/date";

const meta: Meta = {
  title: "Phase 3",
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

// ── ProgressBar ───────────────────────────────────────────────────────────────

export const ProgressBars: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 400 }}>
      <ProgressBar label="Upload" value={65} showValue />
      <ProgressBar label="Storage" value={82} showValue size="sm" />
      <ProgressBar label="Indeterminate" isIndeterminate />
    </div>
  ),
};

// ── Meter ─────────────────────────────────────────────────────────────────────

export const Meters: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 400 }}>
      <Meter label="CPU" value={40} minValue={0} maxValue={100} showValue />
      <Meter label="Memory" value={68} tone="warning" minValue={0} maxValue={100} showValue />
      <Meter label="Disk" value={91} tone="danger" minValue={0} maxValue={100} showValue />
    </div>
  ),
};

// ── Slider ────────────────────────────────────────────────────────────────────

export const Sliders: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 400 }}>
      <Slider label="Volume" defaultValue={50} minValue={0} maxValue={100} />
      <Slider label="Price range" defaultValue={[20, 80]} minValue={0} maxValue={100} />
      <Slider label="Disabled" defaultValue={30} isDisabled />
    </div>
  ),
};

// ── ListBox ───────────────────────────────────────────────────────────────────

export const ListBoxes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 24 }}>
      <ListBox aria-label="Accounts" selectionMode="single" style={{ width: 200, maxHeight: 200 }}>
        <ListBoxSection title="Checking">
          <ListBoxItem id="c1">Main Checking</ListBoxItem>
          <ListBoxItem id="c2">Joint Checking</ListBoxItem>
        </ListBoxSection>
        <ListBoxSection title="Savings">
          <ListBoxItem id="s1">Emergency Fund</ListBoxItem>
          <ListBoxItem id="s2">Vacation</ListBoxItem>
        </ListBoxSection>
      </ListBox>
      <ListBox aria-label="Multi-select" selectionMode="multiple" style={{ width: 200, maxHeight: 200 }}>
        <ListBoxItem id="a">Apple</ListBoxItem>
        <ListBoxItem id="b">Banana</ListBoxItem>
        <ListBoxItem id="c">Cherry</ListBoxItem>
        <ListBoxItem id="d" isDisabled>Durian (unavailable)</ListBoxItem>
      </ListBox>
    </div>
  ),
};

// ── GridList ──────────────────────────────────────────────────────────────────

export const GridLists: Story = {
  render: () => (
    <GridList aria-label="Files" selectionMode="multiple" style={{ maxWidth: 320 }}>
      <GridListItem id="1">project-brief.pdf</GridListItem>
      <GridListItem id="2">design-tokens.css</GridListItem>
      <GridListItem id="3">component-spec.md</GridListItem>
      <GridListItem id="4">mockups.fig</GridListItem>
    </GridList>
  ),
};

// ── Table ─────────────────────────────────────────────────────────────────────

const transactions = [
  { id: "1", date: "2026-08-01", merchant: "Whole Foods", amount: -84.32, category: "Groceries" },
  { id: "2", date: "2026-08-03", merchant: "Shell Gas", amount: -52.00, category: "Transport" },
  { id: "3", date: "2026-08-05", merchant: "Payroll", amount: 3200.00, category: "Income" },
  { id: "4", date: "2026-08-07", merchant: "Netflix", amount: -17.99, category: "Entertainment" },
];

export const Tables: Story = {
  render: () => (
    <Table aria-label="Recent transactions" selectionMode="multiple">
      <TableHeader>
        <Column isRowHeader>Date</Column>
        <Column>Merchant</Column>
        <Column>Category</Column>
        <Column allowsSorting isNumeric>Amount</Column>
      </TableHeader>
      <TableBody items={transactions}>
        {(item) => (
          <Row id={item.id}>
            <Cell>{item.date}</Cell>
            <Cell>{item.merchant}</Cell>
            <Cell>{item.category}</Cell>
            <Cell isNumeric style={{ color: item.amount < 0 ? "var(--ct-danger-text)" : "var(--ct-delta-good)" }}>
              {item.amount < 0 ? "-" : "+"}${Math.abs(item.amount).toFixed(2)}
            </Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  ),
};

export const TableStriped: Story = {
  name: "Table — striped",
  render: () => (
    <Table aria-label="Striped table" isStriped>
      <TableHeader>
        <Column isRowHeader>Name</Column>
        <Column>Role</Column>
        <Column isNumeric>Balance</Column>
      </TableHeader>
      <TableBody>
        <Row id="1"><Cell>Alice</Cell><Cell>Admin</Cell><Cell isNumeric>$12,400</Cell></Row>
        <Row id="2"><Cell>Bob</Cell><Cell>Member</Cell><Cell isNumeric>$4,200</Cell></Row>
        <Row id="3"><Cell>Carol</Cell><Cell>Member</Cell><Cell isNumeric>$8,900</Cell></Row>
        <Row id="4"><Cell>Dave</Cell><Cell>Viewer</Cell><Cell isNumeric>$0</Cell></Row>
      </TableBody>
    </Table>
  ),
};

// ── Calendar ──────────────────────────────────────────────────────────────────

export const Calendars: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
      <Calendar aria-label="Appointment date" />
      <Calendar
        aria-label="Restricted dates"
        defaultValue={parseDate("2026-08-15")}
        minValue={parseDate("2026-08-01")}
        maxValue={parseDate("2026-08-31")}
      />
    </div>
  ),
};

// ── DatePicker ────────────────────────────────────────────────────────────────

export const DatePickers: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 320 }}>
      <DatePicker label="Birth date" />
      <DatePicker label="With description" description="Select your appointment date." />
      <DatePicker label="Disabled" isDisabled defaultValue={parseDate("2026-08-15")} />
    </div>
  ),
};

// ── DateRangePicker ───────────────────────────────────────────────────────────

export const DateRangePickers: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 400 }}>
      <DateRangePicker label="Trip dates" />
      <DateRangePicker label="Fiscal quarter" description="Select the reporting period." />
    </div>
  ),
};

// ── Pagination ────────────────────────────────────────────────────────────────

export const PaginationStory: Story = {
  name: "Pagination",
  render: function PaginationDemo() {
    const [page, setPage] = useState(1);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <p style={{ color: "var(--ct-fg-muted)", fontSize: 13 }}>Page {page} of 24</p>
        <Pagination page={page} totalPages={24} onChange={setPage} />
        <Pagination aria-label="Short list" page={3} totalPages={5} onChange={() => {}} />
      </div>
    );
  },
};

// ── Tree ──────────────────────────────────────────────────────────────────────

export const Trees: Story = {
  render: () => (
    <Tree aria-label="File system" style={{ maxWidth: 280 }}>
      <TreeItem id="src" textValue="src">
        src
        <TreeItem id="components" textValue="components">
          components
          <TreeItem id="button" textValue="button">button</TreeItem>
          <TreeItem id="card" textValue="card">card</TreeItem>
        </TreeItem>
        <TreeItem id="styles" textValue="styles">
          styles
          <TreeItem id="tokens" textValue="tokens.css">tokens.css</TreeItem>
        </TreeItem>
        <TreeItem id="index" textValue="index.ts">index.ts</TreeItem>
      </TreeItem>
      <TreeItem id="package" textValue="package.json">package.json</TreeItem>
    </Tree>
  ),
};
