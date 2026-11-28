import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  Alert,
  AlertDialog,
  Avatar,
  Breadcrumbs,
  BreadcrumbItem,
  Button,
  ButtonGroup,
  ContextMenu,
  Drawer,
  DrawerTrigger,
  HoverCard,
  InputAddon,
  InputGroup,
  Kbd,
  Link,
  Menubar,
  MenubarMenu,
  MenubarItem,
  MenubarSeparator,
  MenuItem,
  Menu,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  ScrollArea,
  Separator,
  Skeleton,
  TextField,
  ToggleButton,
  ToggleGroup,
} from "@jake-t-josephson/cartridge";

const meta: Meta = {
  title: "Phase 5 / shadcn parity",
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

// ── Alert ────────────────────────────────────────────────────────────────────

export const AlertVariants: Story = {
  name: "Alert / All variants",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 480 }}>
      <Alert variant="info" title="Info">Something you should know.</Alert>
      <Alert variant="success" title="Success">Your changes were saved.</Alert>
      <Alert variant="warning" title="Warning">This action is irreversible.</Alert>
      <Alert variant="danger" title="Error">Failed to connect to the server.</Alert>
      <Alert variant="info" title="Dismissible" onDismiss={() => alert("dismissed")}>
        Click ✕ to dismiss.
      </Alert>
    </div>
  ),
};

// ── AlertDialog ───────────────────────────────────────────────────────────────

export const AlertDialogDefault: Story = {
  name: "AlertDialog / Default",
  render: () => (
    <AlertDialog
      trigger={<Button>Open dialog</Button>}
      title="Are you sure?"
      description="This will permanently delete your account and all its data."
      confirmLabel="Delete"
      cancelLabel="Cancel"
      variant="danger"
      onConfirm={() => alert("confirmed")}
    />
  ),
};

// ── Avatar ───────────────────────────────────────────────────────────────────

export const AvatarSizes: Story = {
  name: "Avatar / Sizes + fallback",
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Avatar size="xs" alt="Jake Josephson" />
      <Avatar size="sm" alt="Jake Josephson" />
      <Avatar size="md" alt="Jake Josephson" />
      <Avatar size="lg" alt="Jake Josephson" />
      <Avatar size="xl" alt="Jake Josephson" />
      <Avatar size="md" src="https://github.com/github.png" alt="GitHub" />
      <Avatar size="md" fallback="AB" />
    </div>
  ),
};

// ── Breadcrumbs ───────────────────────────────────────────────────────────────

export const BreadcrumbsDefault: Story = {
  name: "Breadcrumbs / Default",
  render: () => (
    <Breadcrumbs>
      <BreadcrumbItem>
        <Link href="#">Home</Link>
      </BreadcrumbItem>
      <BreadcrumbItem>
        <Link href="#">Components</Link>
      </BreadcrumbItem>
      <BreadcrumbItem>Breadcrumb</BreadcrumbItem>
    </Breadcrumbs>
  ),
};

// ── Separator ─────────────────────────────────────────────────────────────────

export const Separators: Story = {
  name: "Separator / Horizontal + vertical",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 320 }}>
      <Separator />
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 32 }}>
        <span>Left</span>
        <Separator orientation="vertical" />
        <span>Right</span>
      </div>
    </div>
  ),
};

// ── Skeleton ─────────────────────────────────────────────────────────────────

export const SkeletonDefault: Story = {
  name: "Skeleton / Loading state",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 320 }}>
      <Skeleton height={20} />
      <Skeleton height={16} width="80%" />
      <Skeleton height={16} width="60%" />
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <Skeleton width={40} height={40} radius="50%" />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <Skeleton height={16} />
          <Skeleton height={14} width="70%" />
        </div>
      </div>
    </div>
  ),
};

// ── Kbd ───────────────────────────────────────────────────────────────────────

export const KbdDefault: Story = {
  name: "Kbd / Keyboard shortcuts",
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
      <span style={{ color: "var(--ct-fg-muted)", fontSize: 13 }}>Open command palette</span>
      <span style={{ margin: "0 8px" }} />
      <Kbd>Ctrl</Kbd>
      <span>+</span>
      <Kbd>Shift</Kbd>
      <span>+</span>
      <Kbd>P</Kbd>
    </div>
  ),
};

// ── ButtonGroup ───────────────────────────────────────────────────────────────

export const ButtonGroups: Story = {
  name: "ButtonGroup / Horizontal + vertical",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <ButtonGroup aria-label="Text alignment">
        <Button variant="outline">Left</Button>
        <Button variant="outline">Center</Button>
        <Button variant="outline">Right</Button>
      </ButtonGroup>
      <ButtonGroup orientation="vertical" aria-label="Zoom">
        <Button variant="outline">+</Button>
        <Button variant="outline">−</Button>
      </ButtonGroup>
    </div>
  ),
};

// ── ToggleGroup ───────────────────────────────────────────────────────────────

export const ToggleGroupDefault: Story = {
  name: "ToggleGroup / Single + multiple",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <ToggleGroup selectionMode="single" aria-label="View mode">
        <ToggleButton id="list">List</ToggleButton>
        <ToggleButton id="grid">Grid</ToggleButton>
        <ToggleButton id="table">Table</ToggleButton>
      </ToggleGroup>
      <ToggleGroup selectionMode="multiple" aria-label="Formatting">
        <ToggleButton id="bold"><strong>B</strong></ToggleButton>
        <ToggleButton id="italic"><em>I</em></ToggleButton>
        <ToggleButton id="underline"><u>U</u></ToggleButton>
      </ToggleGroup>
    </div>
  ),
};

// ── InputGroup ────────────────────────────────────────────────────────────────

export const InputGroupDefault: Story = {
  name: "InputGroup / Prefix + suffix",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 320 }}>
      <InputGroup>
        <InputAddon>$</InputAddon>
        <TextField label="Amount" placeholder="0.00" />
      </InputGroup>
      <InputGroup>
        <TextField label="Username" placeholder="yourname" />
        <InputAddon>@example.com</InputAddon>
      </InputGroup>
      <InputGroup>
        <InputAddon>https://</InputAddon>
        <TextField label="URL" placeholder="example.com" />
        <InputAddon>.com</InputAddon>
      </InputGroup>
    </div>
  ),
};

// ── HoverCard ─────────────────────────────────────────────────────────────────

export const HoverCardDefault: Story = {
  name: "HoverCard / Hover trigger",
  render: () => (
    <div style={{ padding: 40 }}>
      <HoverCard
        content={
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <strong>Jake Josephson</strong>
            <span style={{ color: "var(--ct-fg-muted)", fontSize: 13 }}>
              Building Amesbury Labs
            </span>
          </div>
        }
      >
        <Link href="#">@jake</Link>
      </HoverCard>
    </div>
  ),
};

// ── ContextMenu ────────────────────────────────────────────────────────────────

export const ContextMenuDefault: Story = {
  name: "ContextMenu / Right-click",
  render: () => (
    <ContextMenu
      menu={
        <Menu onAction={(key) => alert(key)}>
          <MenuItem id="copy">Copy</MenuItem>
          <MenuItem id="cut">Cut</MenuItem>
          <MenuItem id="paste">Paste</MenuItem>
        </Menu>
      }
    >
      <div
        style={{
          padding: 32,
          border: "2px dashed var(--ct-rule)",
          borderRadius: 10,
          textAlign: "center",
          color: "var(--ct-fg-muted)",
          fontSize: 13,
        }}
      >
        Right-click anywhere in this area
      </div>
    </ContextMenu>
  ),
};

// ── Drawer ───────────────────────────────────────────────────────────────────

export const DrawerRight: Story = {
  name: "Drawer / Right side",
  render: () => (
    <DrawerTrigger>
      <Button>Open drawer</Button>
      <Drawer aria-label="Settings" side="right">
        {({ close }) => (
          <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ margin: 0, fontFamily: "var(--ct-font-display)" }}>Settings</h2>
            <p style={{ color: "var(--ct-fg-muted)", fontSize: 14, margin: 0 }}>
              Your preferences are saved automatically.
            </p>
            <Button variant="ghost" onPress={close}>Close</Button>
          </div>
        )}
      </Drawer>
    </DrawerTrigger>
  ),
};

export const DrawerBottom: Story = {
  name: "Drawer / Bottom sheet",
  render: () => (
    <DrawerTrigger>
      <Button>Open sheet</Button>
      <Drawer aria-label="Share" side="bottom">
        {({ close }) => (
          <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ margin: 0, fontFamily: "var(--ct-font-display)" }}>Share</h2>
            <div style={{ display: "flex", gap: 8 }}>
              <Button variant="outline" onPress={close}>Copy link</Button>
              <Button variant="ghost" onPress={close}>Cancel</Button>
            </div>
          </div>
        )}
      </Drawer>
    </DrawerTrigger>
  ),
};

// ── ScrollArea ────────────────────────────────────────────────────────────────

export const ScrollAreaDefault: Story = {
  name: "ScrollArea / Vertical scroll",
  render: () => (
    <ScrollArea maxHeight={200} style={{ maxWidth: 320, border: "2px solid var(--ct-rule)", borderRadius: 10, padding: 12 }}>
      {Array.from({ length: 20 }, (_, i) => (
        <div key={i} style={{ padding: "6px 0", borderBottom: "1px solid var(--ct-rule)", fontSize: 13 }}>
          Item {i + 1}
        </div>
      ))}
    </ScrollArea>
  ),
};

// ── Menubar ───────────────────────────────────────────────────────────────────

export const MenubarDefault: Story = {
  name: "Menubar / File / Edit / View",
  render: () => (
    <Menubar aria-label="Application menu">
      <MenubarMenu label="File">
        <MenubarItem id="new" shortcut="⌘N">New</MenubarItem>
        <MenubarItem id="open" shortcut="⌘O">Open</MenubarItem>
        <MenubarSeparator />
        <MenubarItem id="save" shortcut="⌘S">Save</MenubarItem>
        <MenubarItem id="saveas" shortcut="⇧⌘S">Save as…</MenubarItem>
      </MenubarMenu>
      <MenubarMenu label="Edit">
        <MenubarItem id="undo" shortcut="⌘Z">Undo</MenubarItem>
        <MenubarItem id="redo" shortcut="⌘Y">Redo</MenubarItem>
        <MenubarSeparator />
        <MenubarItem id="cut" shortcut="⌘X">Cut</MenubarItem>
        <MenubarItem id="copy" shortcut="⌘C">Copy</MenubarItem>
        <MenubarItem id="paste" shortcut="⌘V">Paste</MenubarItem>
      </MenubarMenu>
      <MenubarMenu label="View">
        <MenubarItem id="sidebar">Toggle Sidebar</MenubarItem>
        <MenubarItem id="fullscreen" shortcut="F11">Full Screen</MenubarItem>
      </MenubarMenu>
    </Menubar>
  ),
};

// ── NavigationMenu ────────────────────────────────────────────────────────────

export const NavigationMenuDefault: Story = {
  name: "NavigationMenu / With dropdown",
  render: () => (
    <NavigationMenu>
      <NavigationMenuItem href="#">Home</NavigationMenuItem>
      <NavigationMenuItem href="#">Docs</NavigationMenuItem>
      <NavigationMenuTrigger label="Components">
        <NavigationMenuContent>
          <NavigationMenuItem href="#">Button</NavigationMenuItem>
          <NavigationMenuItem href="#">TextField</NavigationMenuItem>
          <NavigationMenuItem href="#">Select</NavigationMenuItem>
          <NavigationMenuItem href="#">Dialog</NavigationMenuItem>
        </NavigationMenuContent>
      </NavigationMenuTrigger>
      <NavigationMenuItem href="#">Blog</NavigationMenuItem>
    </NavigationMenu>
  ),
};
