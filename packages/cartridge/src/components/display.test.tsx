// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, it, vi } from "vitest";

import { parseDate } from "@internationalized/date";
import {
  ActionBar,
  Alert,
  Button,
  Disclosure,
  AppShell,
  Avatar,
  Calendar,
  Card,
  ColorSwatch,
  DescriptionList,
  EmptyState,
  Grid,
  Kbd,
  Meter,
  NavigationMenu,
  NavigationMenuItem,
  Page,
  Preview,
  SidePanel,
  ProgressBar,
  ScrollArea,
  Section,
  Separator,
  Sidebar,
  Skeleton,
  Spinner,
  Stack,
  Stat,
  Stripe,
  Text,
  TitleBar,
  UIProvider,
} from "../index";
import { giveSizes } from "../utils/test-sizes";
import { ChartFrame, Sparkline } from "../charts";

beforeAll(() => giveSizes());
afterEach(cleanup);

it("says how full a meter is, as a bar and as a ring", () => {
  render(
    <>
      <Meter label="Food" value={30} maxValue={120} />
      <Meter aria-label="Gas" shape="ring" value={1} maxValue={2} valueLabel="$1 of $2" />
    </>,
  );
  const food = screen.getByRole("meter", { name: "Food" });
  expect([
    food.getAttribute("aria-valuenow"),
    food.getAttribute("aria-valuemax"),
  ]).toEqual(["30", "120"]);
  expect(food.textContent).toContain("25%");
  expect(screen.getByRole("meter", { name: "Gas" }).getAttribute("aria-valuetext")).toBe(
    "$1 of $2",
  );
});

it("doesn't claim a number for work of unknown length", () => {
  render(<ProgressBar label="Importing" isIndeterminate />);
  expect(
    screen.getByRole("progressbar", { name: "Importing" }).hasAttribute("aria-valuenow"),
  ).toBe(false);
});

it("says what a picture of a person is, and shows initials without one", () => {
  const { container } = render(<Avatar alt="Sam Lee" />);
  expect(screen.getByRole("img", { name: "Sam Lee" })).toBeTruthy();
  expect(container.textContent).toContain("SL");
});

it("names a loading spinner in the app's words", () => {
  render(
    <UIProvider strings={{ spinnerLabel: "Un momento" }}>
      <Spinner />
    </UIProvider>,
  );
  expect(screen.getByRole("img", { name: "Un momento" })).toBeTruthy();
});

it("keeps shapes that stand in for content away from screen readers", () => {
  const { container } = render(
    <>
      <Skeleton width={40} />
      <Stripe />
    </>,
  );
  for (const shape of container.querySelectorAll(".ct-skeleton, .ct-stripe"))
    expect(shape.closest("[aria-hidden=true]")).toBeTruthy();
});

it("shows a number, its change and a line under it", () => {
  render(
    <Stat
      label="Spent"
      value="$40"
      delta="+12%"
      direction="up"
      tone="danger"
      description="of $100"
    />,
  );
  for (const words of ["Spent", "$40", "+12%", "of $100"])
    expect(screen.getByText(words)).toBeTruthy();
});

it("gives a page one main heading, and its parts smaller ones", () => {
  render(
    <Page title="Investments" description="All of them">
      <Section title="Mix">Words</Section>
      <Card title="Accounts">Words</Card>
    </Page>,
  );
  expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual([
    "Investments",
  ]);
  expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
    "Mix",
    "Accounts",
  ]);
});

it("frames an app: links, the page, and a way back", () => {
  render(
    <AppShell
      topBar={<TitleBar title="Push" backHref="/plans" backLabel="Plans" />}
      sidebar={
        <Sidebar title="Loot">
          <NavigationMenu orientation="vertical">
            <NavigationMenuItem href="/a" isCurrent>
              Home
            </NavigationMenuItem>
          </NavigationMenu>
        </Sidebar>
      }
    >
      <Page title="Push">Words</Page>
    </AppShell>,
  );
  expect(screen.getByRole("main").textContent).toContain("Words");
  expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe(
    "page",
  );
  expect(screen.getByRole("link", { name: /Plans/ }).getAttribute("href")).toBe("/plans");
});

it("names the page once in the bar on top, with the page's own buttons", () => {
  render(
    <AppShell header={<nav aria-label="Breadcrumb">Tasks</nav>}>
      <Page title="Tasks" actions={<button>New task</button>}>
        Words
      </Page>
    </AppShell>,
  );
  const button = screen.getByRole("button", { name: "New task" });
  expect(button.closest(".ct-app-shell__bar")).toBeTruthy();
  expect(document.querySelectorAll("[data-title-hidden]")).toHaveLength(1);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
});

it("keeps a title in the page that says something else", () => {
  render(
    <AppShell header={<nav aria-label="Breadcrumb">Push day</nav>}>
      <Page title="Workout done" isTitleShown>
        Words
      </Page>
    </AppShell>,
  );
  expect(document.querySelector("[data-title-hidden]")).toBeNull();
});

it("opens one thing beside the page, and closes with Escape", async () => {
  const onOpenChange = vi.fn();
  render(
    <AppShell>
      <Page title="Tasks">
        <SidePanel title="RUN-1" href="/run-1" onOpenChange={onOpenChange}>
          <button>Inside</button>
        </SidePanel>
      </Page>
    </AppShell>,
  );
  const panel = screen.getByRole("complementary", { name: "RUN-1" });
  expect(screen.getByRole("main").contains(panel)).toBe(false);
  expect(screen.getByRole("link", { name: "Open as a page" }).getAttribute("href")).toBe(
    "/run-1",
  );
  await userEvent.click(screen.getByRole("button", { name: "Inside" }));
  await userEvent.keyboard("{Escape}");
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

it("keeps an example apart from the app it's shown in", () => {
  render(
    <AppShell header={<nav aria-label="Breadcrumb">Page</nav>}>
      <Page title="Page" actions={<button>Copy page</button>}>
        <Preview data-testid="example">
          <AppShell bottomBar={<nav aria-label="Example links">Links</nav>}>
            <Page title="Rules" actions={<button>New rule</button>}>
              <SidePanel title="One rule" onOpenChange={() => {}}>
                Words
              </SidePanel>
              <ActionBar selectedCount={2} onClear={() => {}}>
                <Button>Review</Button>
              </ActionBar>
            </Page>
          </AppShell>
        </Preview>
      </Page>
    </AppShell>,
  );
  const example = screen.getByTestId("example");
  const bar = screen.getAllByRole("region", { name: "Page actions" })[0];
  expect(bar.textContent).toBe("Copy page");
  expect(example.contains(screen.getByRole("button", { name: "New rule" }))).toBe(true);
  expect(example.contains(screen.getByRole("complementary"))).toBe(true);
  expect(example.contains(screen.getByRole("button", { name: "Review" }))).toBe(true);
  expect(document.documentElement.style.getPropertyValue("--ct-bottom-bar")).toBe("");
  expect(screen.getAllByRole("main")).toHaveLength(1);
});

it("frames an example with its controls and code, and makes a small one a picture", () => {
  const { container } = render(
    <>
      <Preview
        variant="outline"
        toolbar={<Button>Reset</Button>}
        code="<Button>Save</Button>"
      >
        <Button>Save</Button>
      </Preview>
      <Preview size="sm">
        <Button>Small</Button>
      </Preview>
    </>,
  );
  const [big, small] = container.querySelectorAll(".ct-preview-frame");
  expect(big.querySelector(".ct-preview")!.textContent).toBe("Save");
  expect(big.contains(screen.getByRole("button", { name: "Reset" }))).toBe(true);
  expect(big.querySelector("pre")!.textContent).toContain("<Button>Save</Button>");
  expect(small.querySelector("[inert]")!.textContent).toBe("Small");
  expect(big.querySelector("[inert]")).toBeNull();
});

it("names icons, and lets a button stand among links", async () => {
  const onPress = vi.fn();
  render(
    <NavigationMenu isIconOnly aria-label="Apps">
      <NavigationMenuItem href="/loot" aria-label="Loot">
        L
      </NavigationMenuItem>
      <NavigationMenuItem aria-label="New page" isCurrent onPress={onPress}>
        +
      </NavigationMenuItem>
    </NavigationMenu>,
  );
  expect(screen.getByRole("link", { name: "Loot" }).getAttribute("href")).toBe("/loot");
  expect(
    screen.getByRole("button", { name: "New page" }).getAttribute("aria-current"),
  ).toBe("page");
  await userEvent.click(screen.getByRole("button", { name: "New page" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("pairs each fact with its name", () => {
  render(<DescriptionList items={[{ label: "Bank", value: "Checking" }]} />);
  expect(screen.getByRole("term").textContent).toBe("Bank");
  expect(screen.getByRole("definition").textContent).toBe("Checking");
});

it("says what is missing, and how to get some", () => {
  render(
    <EmptyState
      title="No rules yet"
      description="Make one"
      actions={<a href="/new">New</a>}
    />,
  );
  expect(screen.getByText("No rules yet")).toBeTruthy();
  expect(screen.getByRole("link", { name: "New" })).toBeTruthy();
});

it("picks a day in a calendar and moves a month", async () => {
  const onChange = vi.fn();
  render(
    <Calendar
      aria-label="Day"
      defaultValue={parseDate("2026-05-10")}
      onChange={onChange}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /May 14/ }));
  expect(String(onChange.mock.lastCall?.[0])).toBe("2026-05-14");
  await userEvent.click(screen.getAllByRole("button", { name: /next/i })[0]!);
  expect(screen.getByRole("heading").textContent).toContain("June");
});

it("hides amounts while the app is private", () => {
  const page = (isPrivate: boolean) => (
    <UIProvider isPrivate={isPrivate}>
      <Stat label="Net" value="$1" isSensitive />
      <Text isSensitive>$2</Text>
      <Meter label="Food" value={1} isSensitive />
    </UIProvider>
  );
  const { container, rerender } = render(page(false));
  expect(container.querySelector("[data-private]")).toBeNull();
  rerender(page(true));
  expect(container.querySelector("[data-private]")).toBeTruthy();
  expect(container.querySelectorAll("[data-sensitive]").length).toBeGreaterThanOrEqual(3);
});

it("lays things out and draws small ones", () => {
  render(
    <Grid columns={2}>
      <ScrollArea aria-label="Long">Words</ScrollArea>
      <Separator />
      <Kbd>K</Kbd>
      <ColorSwatch value="#FF0000" />
      <Sparkline
        aria-label="Balance"
        width={100}
        data={[
          { d: new Date(2026, 0, 1), v: 1 },
          { d: new Date(2026, 0, 2), v: 3 },
        ]}
        x={(p) => p.d}
        y={(p) => p.v}
      />
      <ChartFrame aria-label="Own chart" height={50}>
        {() => <g />}
      </ChartFrame>
    </Grid>,
  );
  expect(screen.getByRole("separator")).toBeTruthy();
  expect(screen.getByRole("img", { name: "Balance" })).toBeTruthy();
  expect(screen.getByText("K").tagName).toBe("KBD");
});

it("lays things in a row or a column", () => {
  const { container } = render(
    <Stack orientation="horizontal" gap="sm" justify="end">
      <Text>One</Text>
    </Stack>,
  );
  const stack = container.querySelector("[data-orientation=horizontal]")!;
  expect(stack.getAttribute("data-gap")).toBe("sm");
  expect(stack.getAttribute("data-justify")).toBe("end");
});

it("takes blocks of text in any part, without broken HTML", () => {
  const onError = vi.spyOn(console, "error").mockImplementation(() => {});
  const words = <Text>Words</Text>;
  render(
    <>
      <EmptyState title={words} description={words} />
      <Stat label={words} value={words} delta={words} description={words} />
    </>,
  );
  expect(onError).not.toHaveBeenCalled();
  onError.mockRestore();
});

it("shows a 0 like any other value", () => {
  const { container } = render(
    <>
      <Stat label="New" value={5} delta={0} direction="flat" tone="success" />
      <Disclosure title="Bills" detail={0}>
        Words
      </Disclosure>
      <Card title={0} />
      <Alert title={0} />
      <EmptyState title="None" description={0} />
      <ActionBar selectedCount={1} detail={0} onClear={() => {}}>
        <Button>Review</Button>
      </ActionBar>
    </>,
  );
  expect(container.querySelector(".ct-stat__delta")?.textContent).toBe("● 0");
  expect(container.querySelector(".ct-stat__value")?.getAttribute("data-tone")).toBe(
    "neutral",
  );
  for (const part of [
    ".ct-disclosure__detail",
    ".ct-heading__title",
    ".ct-alert__title",
    ".ct-empty > :last-child",
    ".ct-action-bar__detail",
  ])
    expect(document.querySelector(part)?.textContent).toBe("0");
});

it("gives a scroll area a role when it has a name", () => {
  render(<ScrollArea aria-label="Activity">Words</ScrollArea>);
  expect(screen.getByRole("region", { name: "Activity" })).toBeTruthy();
});

it("says Back in the app's words", () => {
  render(
    <UIProvider strings={{ backLabel: "Zurück" }}>
      <TitleBar title="Push" backHref="/plans" />
    </UIProvider>,
  );
  expect(screen.getByRole("link", { name: "Zurück" })).toBeTruthy();
});
