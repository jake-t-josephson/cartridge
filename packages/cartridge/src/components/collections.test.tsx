// @vitest-environment jsdom
import {
  act,
  fireEvent,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  Board,
  BoardCard,
  BoardColumn,
  Breadcrumbs,
  BreadcrumbItem,
  Cell,
  Column,
  Disclosure,
  DisclosureGroup,
  GridList,
  GridListCell,
  GridListItem,
  GridListSection,
  Link,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Pagination,
  Row,
  Tab,
  TabList,
  TabPanel,
  Table,
  TableBody,
  TableHeader,
  Tabs,
  Tag,
  TagGroup,
  Tree,
  TreeItem,
  TreeItemCheckbox,
} from "../index";
import { giveSizes } from "../utils/test-sizes";

beforeAll(() => giveSizes());
afterEach(cleanup);

const table = (props: object) => (
  <Table aria-label="Transactions" {...props}>
    <TableHeader>
      <Column id="merchant" isRowHeader allowsSorting>
        Merchant
      </Column>
      <Column id="amount" isNumeric>
        Amount
      </Column>
    </TableHeader>
    <TableBody>
      <Row id="a">
        <Cell>Coffee</Cell>
        <Cell isNumeric>$4</Cell>
      </Row>
      <Row id="b">
        <Cell>Gym</Cell>
        <Cell isNumeric>$30</Cell>
      </Row>
    </TableBody>
  </Table>
);

it("marks the row, card or table row that is open beside its list", () => {
  render(
    <>
      <GridList aria-label="Tasks">
        <GridListItem id="a" isCurrent>
          Oil
        </GridListItem>
      </GridList>
      <Board aria-label="Tasks board">
        <BoardColumn id="todo" title="To do">
          <BoardCard id="b" isCurrent>
            Filter
          </BoardCard>
        </BoardColumn>
      </Board>
    </>,
  );
  for (const name of ["Oil", "Filter"])
    expect(screen.getByRole("row", { name }).hasAttribute("data-current")).toBe(true);
});

it("adds the checkboxes to a table with several choices, and picks all", async () => {
  const onSelectionChange = vi.fn();
  render(table({ selectionMode: "multiple", onSelectionChange }));
  expect(screen.getAllByRole("checkbox")).toHaveLength(3);
  await userEvent.click(screen.getAllByRole("checkbox")[1]!);
  expect([...(onSelectionChange.mock.lastCall?.[0] as Set<string>)]).toEqual(["a"]);
  await userEvent.click(screen.getAllByRole("checkbox")[0]!);
  expect(onSelectionChange).toHaveBeenLastCalledWith("all");
});

it("asks for a sort from a table's heading, both ways", async () => {
  const onSortChange = vi.fn();
  const { rerender } = render(table({ onSortChange }));
  await userEvent.click(screen.getByRole("columnheader", { name: /Merchant/ }));
  expect(onSortChange).toHaveBeenLastCalledWith({
    column: "merchant",
    direction: "ascending",
  });
  rerender(
    table({
      onSortChange,
      sortDescriptor: { column: "merchant", direction: "ascending" },
    }),
  );
  expect(
    screen.getByRole("columnheader", { name: /Merchant/ }).getAttribute("aria-sort"),
  ).toBe("ascending");
  await userEvent.click(screen.getByRole("columnheader", { name: /Merchant/ }));
  expect(onSortChange).toHaveBeenLastCalledWith({
    column: "merchant",
    direction: "descending",
  });
});

it("names a row by its row header", () => {
  render(table({}));
  expect(screen.getByRole("rowheader", { name: "Gym" })).toBeTruthy();
});

it("opens a row of a list, and picks one without opening it", async () => {
  const onAction = vi.fn();
  const onSelectionChange = vi.fn();
  render(
    <GridList
      aria-label="Tasks"
      selectionMode="multiple"
      onAction={onAction}
      onSelectionChange={onSelectionChange}
    >
      <GridListSection title="Today" detail="2">
        <GridListItem id="a" textValue="Oil">
          Oil
        </GridListItem>
        <GridListItem id="b" textValue="Filter" isCurrent>
          <GridListCell width="sm">Due</GridListCell>
          Filter
        </GridListItem>
      </GridListSection>
    </GridList>,
  );
  expect(screen.getByText("Today")).toBeTruthy();
  await userEvent.click(screen.getByRole("row", { name: "Oil" }));
  expect(onAction).toHaveBeenLastCalledWith("a");
  await userEvent.click(
    within(screen.getByRole("row", { name: "Filter" })).getByRole("checkbox"),
  );
  expect([...(onSelectionChange.mock.lastCall?.[0] as Set<string>)]).toEqual(["b"]);
  expect(onAction).toHaveBeenCalledTimes(1);
});

it("moves through a list box with the keyboard, past what is disabled", async () => {
  const onSelectionChange = vi.fn();
  render(
    <ListBox
      aria-label="Accounts"
      selectionMode="single"
      disabledKeys={["b"]}
      onSelectionChange={onSelectionChange}
    >
      <ListBoxSection title="Banks">
        <ListBoxItem id="a">Checking</ListBoxItem>
        <ListBoxItem id="b">Closed</ListBoxItem>
        <ListBoxItem id="c">Savings</ListBoxItem>
      </ListBoxSection>
    </ListBox>,
  );
  expect(screen.getByRole("group", { name: "Banks" })).toBeTruthy();
  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect([...(onSelectionChange.mock.lastCall?.[0] as Set<string>)]).toEqual(["c"]);
});

it("shows one tab's content, and moves with the arrows", async () => {
  render(
    <Tabs>
      <TabList aria-label="Money">
        <Tab id="out">Spending</Tab>
        <Tab id="in">Income</Tab>
      </TabList>
      <TabPanel id="out">Out</TabPanel>
      <TabPanel id="in">In</TabPanel>
    </Tabs>,
  );
  expect(screen.getByRole("tabpanel").textContent).toBe("Out");
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "Income" }).getAttribute("aria-selected")).toBe(
    "true",
  );
  expect(screen.getByRole("tabpanel").textContent).toBe("In");
});

it("picks and removes tags", async () => {
  const onSelectionChange = vi.fn();
  const onRemove = vi.fn();
  render(
    <TagGroup
      label="Tags"
      selectionMode="multiple"
      onSelectionChange={onSelectionChange}
      onRemove={onRemove}
    >
      <Tag id="food">Food</Tag>
      <Tag id="gym">Gym</Tag>
    </TagGroup>,
  );
  await userEvent.click(screen.getByRole("row", { name: "Food" }));
  expect([...(onSelectionChange.mock.lastCall?.[0] as Set<string>)]).toEqual(["food"]);
  await userEvent.click(
    within(screen.getByRole("row", { name: "Gym" })).getByRole("button"),
  );
  expect([...(onRemove.mock.lastCall?.[0] as Set<string>)]).toEqual(["gym"]);
});

it("opens a tree with the arrow keys", async () => {
  render(
    <Tree aria-label="Pages">
      <TreeItem id="home" textValue="Home">
        Home
        <TreeItem id="car" textValue="Car">
          Car
        </TreeItem>
      </TreeItem>
    </Tree>,
  );
  expect(screen.queryByRole("row", { name: "Car" })).toBeNull();
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("row", { name: "Car" })).toBeTruthy();
});

it("opens one disclosure at a time in a group", async () => {
  render(
    <DisclosureGroup>
      <Disclosure id="a" title="First">
        One
      </Disclosure>
      <Disclosure id="b" title="Second" detail="$5">
        Two
      </Disclosure>
    </DisclosureGroup>,
  );
  const button = (name: RegExp) => screen.getByRole("button", { name });
  await userEvent.click(button(/First/));
  expect(button(/First/).getAttribute("aria-expanded")).toBe("true");
  await userEvent.click(button(/Second/));
  expect(button(/First/).getAttribute("aria-expanded")).toBe("false");
  expect(button(/Second/).getAttribute("aria-expanded")).toBe("true");
});

it("marks the last breadcrumb as this page", () => {
  render(
    <Breadcrumbs>
      <BreadcrumbItem>
        <Link href="/a">Plans</Link>
      </BreadcrumbItem>
      <BreadcrumbItem>Push</BreadcrumbItem>
    </Breadcrumbs>,
  );
  expect(screen.getByRole("link", { name: "Plans" }).getAttribute("href")).toBe("/a");
  expect(document.querySelector("[aria-current=page]")?.textContent).toContain("Push");
});

it("goes to a page by number, and stops at both ends", async () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <Pagination value={1} totalPages={20} onChange={onChange} />,
  );
  const all = () => screen.getAllByRole<HTMLButtonElement>("button");
  expect(all()[0]!.disabled).toBe(true);
  expect(all().length).toBeLessThan(12);
  await userEvent.click(all().at(-1)!);
  expect(onChange).toHaveBeenLastCalledWith(2);
  rerender(<Pagination value={20} totalPages={20} onChange={onChange} />);
  expect(all().at(-1)!.disabled).toBe(true);
  expect(document.querySelector("[aria-current=page]")?.textContent).toBe("20");
});

it("keeps its own page when you don't hold it", async () => {
  render(<Pagination defaultValue={2} totalPages={5} />);
  await userEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(document.querySelector("[aria-current=page]")?.textContent).toBe("3");
});

describe("a long list", () => {
  beforeAll(() => {
    vi.stubEnv("VIRT_ON", "1");
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(320);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 320, 400),
    );
  });
  afterAll(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });
  const rows = Array.from({ length: 2000 }, (_, id) => ({ id, name: `Row ${id}` }));
  type Item = (typeof rows)[number];
  it("draws only the rows of a table that fit", () => {
    const { container } = render(
      <Table aria-label="All" isVirtualized>
        <TableHeader>
          <Column isRowHeader>Name</Column>
        </TableHeader>
        <TableBody items={rows}>
          {(row: Item) => (
            <Row>
              <Cell>{row.name}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>,
    );
    expect(container.textContent).toContain("Row 0");
    expect(container.textContent).not.toContain("Row 1999");
  });

  describe("asks for more", () => {
    const list = (onLoadMore?: () => void, isPending?: boolean) => (
      <GridList aria-label="All" onLoadMore={onLoadMore} isPending={isPending}>
        <GridListItem id="a">Coffee</GridListItem>
      </GridList>
    );
    const frame = () => act(() => new Promise((done) => requestAnimationFrame(done)));
    const height = (value: number) =>
      vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(value);

    it("only near the end, wherever the scrolling happens", async () => {
      const scrollHeight = height(9000);
      const more = vi.fn();
      render(<div data-testid="page">{list(more)}</div>);
      await frame();
      expect(more).not.toHaveBeenCalled();
      scrollHeight.mockReturnValue(900);
      fireEvent.scroll(screen.getByTestId("page"));
      expect(more).toHaveBeenCalledTimes(1);
    });

    it("not while they load, and not again by itself when that failed", async () => {
      height(300);
      const more = vi.fn();
      const { rerender } = render(list(more));
      await frame();
      expect(more).toHaveBeenCalledTimes(1);
      rerender(list(more, true));
      fireEvent.scroll(document);
      rerender(list(more));
      await frame();
      expect(more).toHaveBeenCalledTimes(1);
      fireEvent.scroll(document);
      expect(more).toHaveBeenCalledTimes(2);
    });
  });

  it("says that more is on its way", () => {
    render(
      <GridList aria-label="All" onLoadMore={() => {}} isPending>
        <GridListItem id="a">Coffee</GridListItem>
      </GridList>,
    );
    expect(screen.getByRole("img", { name: "Loading" })).toBeTruthy();
  });
});

it("ticks a row of a tree without opening it", async () => {
  const onSelectionChange = vi.fn();
  render(
    <Tree
      aria-label="Pages"
      selectionMode="multiple"
      onSelectionChange={onSelectionChange}
    >
      <TreeItem id="home" textValue="Home">
        <TreeItemCheckbox /> Home
        <TreeItem id="car" textValue="Car">
          <TreeItemCheckbox /> Car
        </TreeItem>
      </TreeItem>
    </Tree>,
  );
  await userEvent.click(screen.getByRole("checkbox"));
  expect([...(onSelectionChange.mock.lastCall?.[0] as Set<string>)]).toEqual(["home"]);
  expect(screen.queryByRole("row", { name: "Car" })).toBeNull();
});
