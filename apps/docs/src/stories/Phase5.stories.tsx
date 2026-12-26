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
  Dialog,
  DialogTrigger,
  InputAddon,
  InputGroup,
  Kbd,
  Link,
  Menubar,
  MenubarMenu,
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
} from "@longplay/cartridge";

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
      <Alert tone="info" title="Info">Something you should know.</Alert>
      <Alert tone="success" title="Success">Your changes were saved.</Alert>
      <Alert tone="warning" title="Warning">This action is irreversible.</Alert>
      <Alert tone="danger" title="Error">Failed to connect to the server.</Alert>
      <Alert tone="info" title="Dismissible" onDismiss={() => {}}>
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
      tone="danger"
      onConfirm={() => new Promise((_, reject) => setTimeout(() => reject(new Error("Example failure")), 600))}
    />
  ),
};

// ── Avatar ───────────────────────────────────────────────────────────────────

export const AvatarSizes: Story = {
  name: "Avatar / Sizes + fallback",
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Avatar size="xs" alt="Sam Lee" />
      <Avatar size="sm" alt="Sam Lee" />
      <Avatar size="md" alt="Sam Lee" />
      <Avatar size="lg" alt="Sam Lee" />
      <Avatar size="xl" alt="Sam Lee" />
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

// ── ContextMenu ────────────────────────────────────────────────────────────────

export const ContextMenuDefault: Story = {
  name: "ContextMenu / Right-click",
  render: () => (
    <ContextMenu
      menu={
        <Menu onAction={(key) => console.log(key)}>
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

// ── Dialog from an edge ──────────────────────────────────────────────────────

export const Drawers: Story = {
  name: "Dialog / From each edge",
  render: () => (
    <div style={{ display: "flex", gap: 8 }}>
      {(["left", "right", "top", "bottom"] as const).map((placement) => (
        <DialogTrigger key={placement}>
          <Button variant="outline">{placement}</Button>
          <Dialog title="Settings" placement={placement}>
            {({ close }) => <Button onPress={close}>Done</Button>}
          </Dialog>
        </DialogTrigger>
      ))}
    </div>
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
        <MenuItem id="new" shortcut="⌘N">New</MenuItem>
        <MenuItem id="open" shortcut="⌘O">Open</MenuItem>
        <Separator />
        <MenuItem id="save" shortcut="⌘S">Save</MenuItem>
        <MenuItem id="saveas" shortcut="⇧⌘S">Save as…</MenuItem>
      </MenubarMenu>
      <MenubarMenu label="Edit">
        <MenuItem id="undo" shortcut="⌘Z">Undo</MenuItem>
        <MenuItem id="redo" shortcut="⌘Y">Redo</MenuItem>
        <Separator />
        <MenuItem id="cut" shortcut="⌘X">Cut</MenuItem>
        <MenuItem id="copy" shortcut="⌘C">Copy</MenuItem>
        <MenuItem id="paste" shortcut="⌘V">Paste</MenuItem>
      </MenubarMenu>
      <MenubarMenu label="View">
        <MenuItem id="sidebar">Toggle Sidebar</MenuItem>
        <MenuItem id="fullscreen" shortcut="F11">Full Screen</MenuItem>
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
