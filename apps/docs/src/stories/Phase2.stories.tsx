import type { Meta, StoryObj } from "@storybook/react";
import {
  Button,
  DialogTrigger,
  Modal,
  Dialog,
  Disclosure,
  DisclosureGroup,
  MenuTrigger,
  Menu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  Popover,
  PopoverTrigger,
  Tabs,
  TabList,
  Tab,
  TabPanel,
  ToastRegion,
  toastQueue,
  Tooltip,
  TooltipTrigger,
  TextField,
} from "@jake-t-josephson/cartridge";

const meta: Meta = {
  title: "Phase 2",
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

// ── Tooltip ───────────────────────────────────────────────────────────────────

export const Tooltips: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 24, padding: 48 }}>
      <TooltipTrigger>
        <Button>Hover me</Button>
        <Tooltip>This is a tooltip with helpful info.</Tooltip>
      </TooltipTrigger>
      <TooltipTrigger>
        <Button variant="outline">Top placement</Button>
        <Tooltip placement="top">Shows above</Tooltip>
      </TooltipTrigger>
    </div>
  ),
};

// ── Popover ───────────────────────────────────────────────────────────────────

export const Popovers: Story = {
  render: () => (
    <div style={{ padding: 64 }}>
      <PopoverTrigger>
        <Button variant="outline">Open popover</Button>
        <Popover arrow placement="bottom">
          <p style={{ margin: 0 }}>This is a popover with custom content.</p>
          <p style={{ marginTop: 8, fontSize: 13 }}>You can put anything here.</p>
        </Popover>
      </PopoverTrigger>
    </div>
  ),
};

// ── Menu ──────────────────────────────────────────────────────────────────────

export const Menus: Story = {
  render: () => (
    <div style={{ padding: 24 }}>
      <MenuTrigger>
        <Button variant="outline">Open menu ▾</Button>
        <Menu>
          <MenuItem id="new">New file</MenuItem>
          <MenuItem id="open">Open…</MenuItem>
          <MenuSeparator />
          <MenuSection title="Edit">
            <MenuItem id="cut">Cut</MenuItem>
            <MenuItem id="copy">Copy</MenuItem>
            <MenuItem id="paste">Paste</MenuItem>
          </MenuSection>
          <MenuSeparator />
          <MenuItem id="delete" data-danger>Delete</MenuItem>
        </Menu>
      </MenuTrigger>
    </div>
  ),
};

// ── Dialog / Modal ────────────────────────────────────────────────────────────

export const Dialogs: Story = {
  render: () => (
    <div style={{ padding: 24 }}>
      <DialogTrigger>
        <Button>Open dialog</Button>
        <Modal>
          <Dialog title="Confirm action" stripe>
            <p>Are you sure you want to do this? This action cannot be undone.</p>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <Button variant="danger">Delete</Button>
              <Button variant="outline">Cancel</Button>
            </div>
          </Dialog>
        </Modal>
      </DialogTrigger>
    </div>
  ),
};

// ── Tabs ──────────────────────────────────────────────────────────────────────

export const TabsStory: Story = {
  name: "Tabs",
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <Tabs defaultSelectedKey="overview">
        <TabList>
          <Tab id="overview">Overview</Tab>
          <Tab id="transactions">Transactions</Tab>
          <Tab id="settings">Settings</Tab>
          <Tab id="disabled" isDisabled>Disabled</Tab>
        </TabList>
        <TabPanel id="overview">
          <p>Overview content goes here.</p>
        </TabPanel>
        <TabPanel id="transactions">
          <p>Transaction list goes here.</p>
        </TabPanel>
        <TabPanel id="settings">
          <TextField label="Display name" />
        </TabPanel>
      </Tabs>
    </div>
  ),
};

// ── Disclosure ────────────────────────────────────────────────────────────────

export const Disclosures: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 480 }}>
      <Disclosure title="Standalone accordion">
        <p>This content is hidden until expanded.</p>
      </Disclosure>
      <DisclosureGroup allowsMultipleExpanded>
        <Disclosure title="What is Cartridge?">
          <p>A React Aria + CSS component library with a 90s Japanese console aesthetic.</p>
        </Disclosure>
        <Disclosure title="How do I install it?">
          <code>npm install @jake-t-josephson/cartridge</code>
        </Disclosure>
        <Disclosure title="Does it support dark mode?">
          <p>Yes — all tokens use <code>light-dark()</code> and respond to <code>data-theme</code>.</p>
        </Disclosure>
      </DisclosureGroup>
    </div>
  ),
};

// ── Toast ─────────────────────────────────────────────────────────────────────

export const Toasts: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Button onClick={() => toastQueue.add("Default notification")}>Default toast</Button>
      <Button
        variant="outline"
        onClick={() => toastQueue.add("Changes saved successfully!", { variant: "success" })}
      >
        Success toast
      </Button>
      <Button
        variant="outline"
        onClick={() => toastQueue.add("Your session expires in 5 minutes.", { variant: "warning" })}
      >
        Warning toast
      </Button>
      <Button
        variant="danger"
        onClick={() => toastQueue.add("Something went wrong. Please try again.", { variant: "critical" })}
      >
        Critical toast
      </Button>
      <ToastRegion />
    </div>
  ),
};
