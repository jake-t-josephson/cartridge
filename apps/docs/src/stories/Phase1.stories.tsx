import type { Meta, StoryObj } from "@storybook/react";
import {
  Badge,
  Button,
  IconButton,
  LinkButton,
  ToggleButton,
  Card,
  Stripe,
  Checkbox,
  CheckboxGroup,
  Link,
  NumberField,
  Radio,
  RadioGroup,
  SearchField,
  Select,
  SelectItem,
  ComboBox,
  ComboBoxItem,
  Spinner,
  Switch,
  Tag,
  TagGroup,
  TagList,
  TextArea,
  TextField,
} from "@jake-t-josephson/cartridge";

// ── Meta ─────────────────────────────────────────────────────────────────────

const meta: Meta = {
  title: "Phase 1",
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

// ── Spinner ───────────────────────────────────────────────────────────────────

export const Spinners: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </div>
  ),
};

// ── Badge ─────────────────────────────────────────────────────────────────────

export const Badges: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Badge>Default</Badge>
      <Badge variant="primary">Primary</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="serious">Serious</Badge>
      <Badge variant="critical">Critical</Badge>
      <Badge size="sm">Small</Badge>
    </div>
  ),
};

// ── Button ────────────────────────────────────────────────────────────────────

export const Buttons: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <Button>Solid</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <Button isDisabled>Disabled</Button>
        <Button isPending>Loading</Button>
        <IconButton aria-label="Settings" variant="outline">⚙</IconButton>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToggleButton>Toggle me</ToggleButton>
        <LinkButton href="#">Link button</LinkButton>
      </div>
    </div>
  ),
};

// ── Card + Stripe ─────────────────────────────────────────────────────────────

export const Cards: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 640 }}>
      <Card>
        <p>Plain card</p>
      </Card>
      <Card stripe>
        <p>Card with stripe</p>
      </Card>
      <Card>
        <Stripe />
        <p style={{ marginTop: 8 }}>Standalone stripe</p>
      </Card>
    </div>
  ),
};

// ── Link ──────────────────────────────────────────────────────────────────────

export const Links: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Link href="#">Default link</Link>
      <Link href="#" variant="muted">Muted link</Link>
      <Link href="#" variant="nav">Nav link</Link>
      <Link href="#" variant="nav" data-current>Active nav link</Link>
      <Link href="#" isDisabled>Disabled link</Link>
    </div>
  ),
};

// ── TextField ─────────────────────────────────────────────────────────────────

export const TextFields: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 320 }}>
      <TextField label="Email" placeholder="you@example.com" />
      <TextField label="With description" description="We'll never share this." placeholder="Name" />
      <TextField label="With error" isInvalid defaultValue="bad" errorMessage="Invalid value" />
      <TextField label="Disabled" isDisabled defaultValue="Readonly" />
      <TextField label="Small" size="sm" placeholder="Compact" />
      <TextField label="Large" size="lg" placeholder="Large" />
    </div>
  ),
};

// ── TextArea ──────────────────────────────────────────────────────────────────

export const TextAreas: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 320 }}>
      <TextArea label="Notes" placeholder="Write something…" />
      <TextArea label="Invalid" isInvalid errorMessage="Required" />
    </div>
  ),
};

// ── NumberField ───────────────────────────────────────────────────────────────

export const NumberFields: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 240 }}>
      <NumberField label="Quantity" defaultValue={1} minValue={0} />
      <NumberField label="Price" defaultValue={9.99} formatOptions={{ style: "currency", currency: "USD" }} />
    </div>
  ),
};

// ── SearchField ───────────────────────────────────────────────────────────────

export const SearchFields: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 320 }}>
      <SearchField label="Search" placeholder="Search…" />
      <SearchField placeholder="No label" />
    </div>
  ),
};

// ── Checkbox ──────────────────────────────────────────────────────────────────

export const Checkboxes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Checkbox>Default</Checkbox>
        <Checkbox defaultSelected>Selected</Checkbox>
        <Checkbox isIndeterminate>Indeterminate</Checkbox>
        <Checkbox isDisabled>Disabled</Checkbox>
      </div>
      <CheckboxGroup label="Fruits">
        <Checkbox value="apple">Apple</Checkbox>
        <Checkbox value="banana">Banana</Checkbox>
        <Checkbox value="cherry">Cherry</Checkbox>
      </CheckboxGroup>
    </div>
  ),
};

// ── Radio ─────────────────────────────────────────────────────────────────────

export const Radios: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 32 }}>
      <RadioGroup label="Plan" defaultValue="pro">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
        <Radio value="enterprise">Enterprise</Radio>
      </RadioGroup>
      <RadioGroup label="Layout" orientation="horizontal" defaultValue="grid">
        <Radio value="list">List</Radio>
        <Radio value="grid">Grid</Radio>
      </RadioGroup>
    </div>
  ),
};

// ── Switch ────────────────────────────────────────────────────────────────────

export const Switches: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Switch>Notifications</Switch>
      <Switch defaultSelected>Dark mode</Switch>
      <Switch isDisabled>Disabled</Switch>
    </div>
  ),
};

// ── Select ────────────────────────────────────────────────────────────────────

export const Selects: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 280 }}>
      <Select label="Country" placeholder="Select country…">
        <SelectItem id="us">United States</SelectItem>
        <SelectItem id="gb">United Kingdom</SelectItem>
        <SelectItem id="ca">Canada</SelectItem>
        <SelectItem id="au">Australia</SelectItem>
      </Select>
      <Select label="Disabled" isDisabled placeholder="N/A">
        <SelectItem id="x">Item</SelectItem>
      </Select>
    </div>
  ),
};

// ── ComboBox ──────────────────────────────────────────────────────────────────

export const ComboBoxes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 280 }}>
      <ComboBox label="Framework" placeholder="Type or pick…">
        <ComboBoxItem id="react">React</ComboBoxItem>
        <ComboBoxItem id="vue">Vue</ComboBoxItem>
        <ComboBoxItem id="svelte">Svelte</ComboBoxItem>
        <ComboBoxItem id="solid">Solid</ComboBoxItem>
      </ComboBox>
    </div>
  ),
};

// ── Tag ───────────────────────────────────────────────────────────────────────

export const Tags: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Tag>React</Tag>
        <Tag>TypeScript</Tag>
        <Tag>CSS</Tag>
      </div>
      <TagGroup label="Technologies" selectionMode="multiple">
        <TagList>
          <Tag id="react">React</Tag>
          <Tag id="ts">TypeScript</Tag>
          <Tag id="css">CSS</Tag>
          <Tag id="node">Node.js</Tag>
        </TagList>
      </TagGroup>
    </div>
  ),
};
