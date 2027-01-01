import { useState } from "react";
import { parseDate, parseTime } from "@internationalized/date";
import type { Key } from "react-aria-components";
import type { Meta, StoryObj } from "@storybook/react";
import {
  AppShell,
  Badge,
  Button,
  Card,
  Checkbox,
  ColorSwatch,
  ColorSwatchPicker,
  ComboBox,
  DatePicker,
  DescriptionList,
  Disclosure,
  DisclosureGroup,
  EmptyState,
  FieldRow,
  FieldRows,
  Grid,
  GridList,
  GridListItem,
  GridListSection,
  Link,
  ListBoxItem,
  Meter,
  NavigationMenu,
  NavigationMenuItem,
  NumberField,
  Page,
  Preview,
  Reader,
  ReaderBlock,
  ReaderPart,
  Section,
  Select,
  Sidebar,
  Stack,
  Stat,
  Switch,
  Tag,
  TagGroup,
  Text,
  TextArea,
  TextField,
  TimeField,
  TitleField,
  ToggleButton,
  ToggleGroup,
  UIProvider,
} from "@longplay/cartridge";

const meta: Meta = { title: "Layout", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

const days = [
  {
    id: "today",
    title: "Today",
    total: "−$82.45",
    rows: [{ id: "a", name: "Trader Joe's", category: "Groceries", amount: "−$82.45" }],
  },
  {
    id: "yesterday",
    title: "Yesterday",
    total: "+$2,377.01",
    rows: [
      { id: "b", name: "Paycheck", category: "Income", amount: "+$2,400.00" },
      { id: "c", name: "Netflix", category: "Subscriptions", amount: "−$22.99" },
    ],
  },
];

const sidebar = (isCollapsed?: boolean) => (
  <Sidebar
    title="Loot"
    isCollapsed={isCollapsed}
    footer={
      isCollapsed ? undefined : (
        <Text isMuted size="sm" isTruncated>
          sam@example.com
        </Text>
      )
    }
  >
    <NavigationMenu orientation="vertical" aria-label="Pages">
      <NavigationMenuItem href="#dashboard" isCurrent>
        Dashboard
      </NavigationMenuItem>
      <NavigationMenuItem href="#transactions">Transactions</NavigationMenuItem>
    </NavigationMenu>
  </Sidebar>
);

const page = (
  <Page
    title="Dashboard"
    description="December 2026"
    actions={<Button>Add account</Button>}
  >
    <Card>
      <Grid columns={3}>
        <Stat
          label="Spent this month"
          value="$1,284.10"
          description="of $3,000 budgeted"
          isSensitive
        />
        <Stat label="Left to spend" value="$1,715.90" tone="success" isSensitive />
        <Stat
          label="To review"
          value="12"
          description={<Link href="#review">Review them</Link>}
        />
      </Grid>
    </Card>
    <Grid columns="main-side">
      <Card
        title="To review"
        actions={
          <Link href="#all" isQuiet>
            See all
          </Link>
        }
        isPadded={false}
      >
        <GridList aria-label="To review" isDivided>
          {days.map((day) => (
            <GridListSection key={day.id} title={day.title} detail={day.total}>
              {day.rows.map((row) => (
                <GridListItem
                  key={row.id}
                  id={row.id}
                  textValue={row.name}
                  onAction={() => undefined}
                >
                  <Stack orientation="horizontal" align="center">
                    <Stack gap="xs" isGrowing>
                      <Text isStrong>{row.name}</Text>
                      <div>
                        <Badge size="sm">{row.category}</Badge>
                      </div>
                    </Stack>
                    <Checkbox>Reviewed</Checkbox>
                    <Text isStrong isNumeric isSensitive>
                      {row.amount}
                    </Text>
                  </Stack>
                </GridListItem>
              ))}
            </GridListSection>
          ))}
        </GridList>
      </Card>
      <Card title="Top categories">
        <Stack gap="sm">
          <Meter label="Groceries" value={82} valueLabel="$410 of $500" tone="warning" />
          <Meter label="Dining" value={40} valueLabel="$80 of $200" tone="success" />
        </Stack>
      </Card>
    </Grid>
  </Page>
);

export const App: Story = {
  name: "AppShell / Expanded",
  render: () => <AppShell sidebar={sidebar()}>{page}</AppShell>,
};
export const Collapsed: Story = {
  name: "AppShell / Collapsed",
  render: () => <AppShell sidebar={sidebar(true)}>{page}</AppShell>,
};
export const Phone: Story = {
  name: "AppShell / Phone",
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <AppShell
      sidebar={sidebar()}
      bottomBar={
        <NavigationMenu aria-label="Main pages">
          <NavigationMenuItem href="#" isCurrent>
            Dashboard
          </NavigationMenuItem>
          <NavigationMenuItem href="#">Transactions</NavigationMenuItem>
        </NavigationMenu>
      }
    >
      {page}
    </AppShell>
  ),
};
export const Private: Story = {
  name: "UIProvider / Amounts hidden",
  render: () => <UIProvider isPrivate>{page}</UIProvider>,
};

export const Centered: Story = {
  name: "Page / Centered",
  render: () => (
    <Page title="Longplay" width="narrow" isCentered>
      <Card>
        <Section title="Sign in" description="We'll email you a link.">
          <Button>Email me a link</Button>
        </Section>
      </Card>
    </Page>
  ),
};

export const SideAndMain: Story = {
  name: "Grid / A list beside what you pick",
  render: () => (
    <Page title="Budgets">
      <Grid columns="side-main">
        <DisclosureGroup allowsMultipleExpanded defaultExpandedKeys={["food"]}>
          <Disclosure id="food" title="Food" detail="$490 of $700" isPadded={false}>
            <GridList
              aria-label="Food"
              isDivided
              selectionMode="single"
              selectionBehavior="replace"
              defaultSelectedKeys={["groceries"]}
            >
              <GridListItem id="groceries">Groceries</GridListItem>
              <GridListItem id="dining">Dining</GridListItem>
            </GridList>
          </Disclosure>
        </DisclosureGroup>
        <Section
          title="Groceries"
          description="Food"
          actions={<Button variant="outline">Edit</Button>}
        >
          <DescriptionList
            items={[
              { label: "Transactions", value: 12 },
              { label: "Budget", value: "$500.00" },
            ]}
          />
        </Section>
      </Grid>
    </Page>
  ),
};

export const TextLooks: Story = {
  name: "Text / Sizes and tones",
  parameters: { layout: "padded" },
  render: () => (
    <Grid columns={2}>
      <Stack gap="sm">
        {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
          <Text key={size} size={size}>
            Size {size}
          </Text>
        ))}
        <Text isCode size="xl">
          AB3XK9PQ
        </Text>
      </Stack>
      <Stack gap="sm">
        {(["neutral", "info", "success", "warning", "danger"] as const).map((tone) => (
          <Text key={tone} tone={tone} isStrong>
            {tone}
          </Text>
        ))}
        <Text isMuted>Muted</Text>
      </Stack>
    </Grid>
  ),
};

export const Small: Story = {
  name: "Empty state, colours and quiet tags",
  parameters: { layout: "padded" },
  render: () => (
    <Stack>
      <Card>
        <EmptyState
          title="No tags yet"
          description="Tags group transactions."
          actions={<Button size="sm">New tag</Button>}
        />
      </Card>
      <Stack orientation="horizontal" gap="sm" align="center">
        <ColorSwatch value="#059669" />
        <Text>Groceries</Text>
      </Stack>
      <TagGroup
        aria-label="Open pages"
        variant="ghost"
        isWrapped={false}
        selectionMode="single"
        defaultSelectedKeys={["a"]}
        onRemove={() => undefined}
      >
        <Tag id="a">Dashboard</Tag>
        <Tag id="b">Transactions</Tag>
      </TagGroup>
    </Stack>
  ),
};

const cover = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#2961ce"/><circle cx="5" cy="5" r="3" fill="#ffd21f"/></svg>')}`;

export const PageWithPicture: Story = {
  name: "Page / With a picture",
  render: () => (
    <Page
      title="Morning Coffee"
      width="standard"
      picture={cover}
      description={
        <Text size="sm" isMuted maxLines={2}>
          Two friends talk about the week over coffee, with a guest now and then. New
          episodes come out every Tuesday, and the long ones are worth it.
        </Text>
      }
      actions={<Button>Play latest</Button>}
    >
      <Card title="Episodes">The first one</Card>
    </Page>
  ),
};

export const PreviewFramed: StoryObj = {
  name: "Preview / With controls and code",
  render: () => (
    <Page title="Button" width="standard">
      <Preview
        variant="outline"
        toolbar={<Switch>Disabled</Switch>}
        code="<Button>Save</Button>"
      >
        <Button>Save</Button>
      </Preview>
      <Preview variant="outline" size="lg">
        <AppShell sidebar={<Sidebar title="Loot">Links</Sidebar>}>
          <Page title="Rules">
            <Card>Contains “trader joe”</Card>
          </Page>
        </AppShell>
      </Preview>
    </Page>
  ),
};

export const PreviewSmall: StoryObj = {
  name: "Preview / As tiles",
  render: () => (
    <GridList aria-label="Components" layout="cards">
      {["Save", "Cancel", "Delete"].map((name) => (
        <GridListItem key={name} id={name} textValue={name} onAction={() => {}}>
          <Stack gap="sm">
            <Preview size="sm">
              <Button>{name}</Button>
            </Preview>
            <Text isStrong>{name}</Text>
          </Stack>
        </GridListItem>
      ))}
    </GridList>
  ),
};

function PickedVerses({ size }: { size: "sm" | "md" | "lg" }) {
  const [keys, setKeys] = useState<Iterable<Key>>(["2"]);
  return (
    <Reader
      aria-label="Chapter 1"
      size={size}
      selectionMode="multiple"
      selectedKeys={keys}
      onSelectionChange={setKeys}
    >
      <ReaderBlock title="The harbor" description="Early spring" isCurrent>
        <ReaderPart id="1" label="1">
          The boats left before the sun was up, one after the other, past the light.
        </ReaderPart>
        <ReaderPart id="2" label="2" color="var(--ct-chart-3)">
          Nobody waved, because nobody was awake to see them go.
        </ReaderPart>
        <ReaderPart id="3" label="3" color="var(--ct-chart-1)">
          By noon the wind had turned.
        </ReaderPart>
      </ReaderBlock>
      <ReaderBlock indent={1}>
        <ReaderPart id="4" label="4">
          Bring them home, said the water,
        </ReaderPart>
      </ReaderBlock>
      <ReaderBlock indent={2}>
        <ReaderPart id="4">bring them home.</ReaderPart>
      </ReaderBlock>
    </Reader>
  );
}

export const ReaderSizes: Story = {
  render: () => (
    <Stack gap="xl">
      <PickedVerses size="sm" />
      <PickedVerses size="md" />
      <PickedVerses size="lg" />
    </Stack>
  ),
};

function EventRows() {
  return (
    <FieldRows>
      <TitleField aria-label="What" size="sm" defaultValue="Piano lesson" />
      <FieldRow label="This event repeats. Change">
        <ToggleGroup defaultValue="one">
          <ToggleButton id="one">Only Tue, Jan 5</ToggleButton>
          <ToggleButton id="all">Every time</ToggleButton>
        </ToggleGroup>
      </FieldRow>
      <DatePicker label="Day" defaultValue={parseDate("2027-01-05")} />
      <Switch>All day</Switch>
      <TimeField label="Starts" defaultValue={parseTime("16:00")} />
      <TextField label="Place" description="Opens in Maps" />
      <TextField
        label="Invite"
        defaultValue="sam"
        isInvalid
        errorMessage="Not an email"
      />
      <NumberField label="Seats" defaultValue={2} showSteppers />
      <Select label="Repeats" defaultValue="week">
        <ListBoxItem id="week">Every week</ListBoxItem>
        <ListBoxItem id="month">Every month</ListBoxItem>
      </Select>
      <ComboBox label="Teacher" defaultValue="robin">
        <ListBoxItem id="robin">Robin</ListBoxItem>
      </ComboBox>
      <TagGroup label="Guests" onRemove={() => undefined}>
        <Tag id="sam">Sam, going</Tag>
        <Tag id="alex">Alex, no answer yet</Tag>
      </TagGroup>
      <Checkbox defaultSelected>Email guests</Checkbox>
      <ColorSwatchPicker
        label="Color"
        colors={["var(--ct-chart-1)", "var(--ct-chart-2)"]}
      />
      <Disclosure title="More" defaultExpanded>
        <FieldRows>
          <TextArea label="Notes" rows={2} defaultValue="Bring the red book" />
          <TextField label="Room" isDisabled defaultValue="2B" />
        </FieldRows>
      </Disclosure>
    </FieldRows>
  );
}

export const Rows: Story = { render: () => <EventRows /> };
