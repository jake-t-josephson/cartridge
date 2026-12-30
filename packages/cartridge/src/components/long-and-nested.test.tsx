// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Collection, useDragAndDrop } from "react-aria-components";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Barcode,
  Board,
  BoardCard,
  BoardColumn,
  CreditCard,
  GridList,
  GridListItem,
  Meter,
  ProgressBar,
  Tree,
  TreeItem,
} from "../index";
import { giveSizes } from "../utils/test-sizes";

beforeAll(() => giveSizes());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const finger = { pointerType: "touch", isPrimary: true, pointerId: 1, button: 0 };
const hold = (name: string) => {
  vi.useFakeTimers();
  fireEvent.pointerDown(screen.getByRole("row", { name }), finger);
  act(() => void vi.advanceTimersByTime(500));
};

describe("GridList with allowsHoldToSelect", () => {
  const rows = [1, 2].map((id) => ({ id, name: `Row ${id}` }));
  const list = (props: object) => (
    <GridList aria-label="Rows" items={rows} allowsHoldToSelect {...props}>
      {(row) => <GridListItem textValue={row.name}>{row.name}</GridListItem>}
    </GridList>
  );

  it("starts with everything picked", () => {
    render(list({ defaultSelectedKeys: "all" }));
    for (const { name } of rows)
      expect(screen.getByRole("row", { name }).getAttribute("aria-selected")).toBe(
        "true",
      );
  });

  it("picks a row with a number for an id, and gives that number back", () => {
    const onSelectionChange = vi.fn();
    render(list({ onSelectionChange }));
    hold("Row 2");
    expect([...onSelectionChange.mock.lastCall![0]]).toEqual([2]);
    expect(screen.getByRole("row", { name: "Row 2" }).dataset.selected).toBe("true");
  });

  it("doesn't pick a disabled row", () => {
    const onSelectionChange = vi.fn();
    render(list({ onSelectionChange, disabledKeys: [2] }));
    hold("Row 2");
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("lets the next tap through when the finger went on to scroll", () => {
    const onClick = vi.fn();
    render(
      <>
        {list({})}
        <button onClick={onClick}>Delete</button>
      </>,
    );
    hold("Row 1");
    fireEvent.pointerCancel(window, finger);
    act(() => void vi.advanceTimersByTime(1000));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

it("asks for more only once while people keep scrolling", async () => {
  const more = vi.fn();
  render(
    <GridList aria-label="All" onLoadMore={more}>
      <GridListItem id="a">Coffee</GridListItem>
    </GridList>,
  );
  await act(() => new Promise((done) => requestAnimationFrame(done)));
  for (let i = 0; i < 5; i++) fireEvent.scroll(document);
  expect(more).toHaveBeenCalledTimes(1);
});

function Draggable({ kind }: { kind: "tree" | "list" }) {
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ "text/plain": String(key) })),
  });
  return kind === "tree" ? (
    <Tree aria-label="Pages" dragAndDropHooks={dragAndDropHooks}>
      <TreeItem id="a" textValue="Coffee">
        Coffee
      </TreeItem>
    </Tree>
  ) : (
    <GridList aria-label="Pages" dragAndDropHooks={dragAndDropHooks}>
      <GridListItem id="a">Coffee</GridListItem>
    </GridList>
  );
}

it.each(["tree", "list"] as const)("names the drag handle of a %s", (kind) => {
  render(<Draggable kind={kind} />);
  expect(screen.getByRole("button", { name: "Drag Coffee" })).toBeTruthy();
});

describe("Tree", () => {
  interface Page {
    id: string;
    name: string;
    pages?: Page[];
  }
  const pages: Page[] = [
    { id: "home", name: "Home", pages: [{ id: "car", name: "Car" }] },
    { id: "work", name: "Work" },
  ];
  const item = (page: Page) => (
    <TreeItem id={page.id} textValue={page.name}>
      {page.name}
      <Collection items={page.pages ?? []}>{item}</Collection>
    </TreeItem>
  );

  it("takes nested items from a Collection", () => {
    render(
      <Tree aria-label="Pages" items={pages} defaultExpandedKeys={["home"]}>
        {item}
      </Tree>,
    );
    expect(screen.getByRole("row", { name: "Car" }).getAttribute("aria-level")).toBe("2");
  });

  it("takes nested items from a fragment", () => {
    render(
      <Tree aria-label="Pages" defaultExpandedKeys={["home"]}>
        <TreeItem id="home" textValue="Home">
          <>
            Home
            <TreeItem id="car" textValue="Car">
              Car
            </TreeItem>
          </>
        </TreeItem>
      </Tree>,
    );
    expect(screen.getByRole("row", { name: "Car" }).getAttribute("aria-level")).toBe("2");
  });

  it("loads more like the other lists", async () => {
    const onLoadMore = vi.fn();
    const tree = (isPending: boolean) => (
      <Tree aria-label="Pages" onLoadMore={onLoadMore} isPending={isPending}>
        <TreeItem id="home" textValue="Home">
          Home
        </TreeItem>
      </Tree>
    );
    const { rerender } = render(tree(false));
    await act(() => new Promise((done) => requestAnimationFrame(done)));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(tree(true));
    expect(screen.getByRole("img", { name: "Loading" })).toBeTruthy();
  });
});

it("passes what it doesn't know on to a board column, and draws cards again", () => {
  const board = (word: string) => (
    <Board aria-label="Tasks">
      <BoardColumn
        id="todo"
        title="To do"
        data-testid="column"
        style={{ opacity: 0.5 }}
        items={ONE_CARD}
        dependencies={[word]}
      >
        {(card) => <BoardCard id={card.id}>{word}</BoardCard>}
      </BoardColumn>
    </Board>
  );
  const { rerender } = render(board("Shoes"));
  expect(screen.getByTestId("column").style.opacity).toBe("0.5");
  rerender(board("Socks"));
  expect(screen.getByRole("row").textContent).toContain("Socks");
});
const ONE_CARD = [{ id: "1" }];

it("shows no more than the last four digits of a card", () => {
  render(<CreditCard title="Travel" lastDigits="4242424242421881" />);
  expect(screen.getByRole("img", { name: "Ends in 1881" }).textContent).toBe("•••• 1881");
});

it("keeps the name of a barcode that can't be drawn", () => {
  render(<Barcode aria-label="Gym pass" value="é" />);
  expect(screen.getByRole("figure", { name: "Gym pass" })).toBeTruthy();
});

it("reads a value that isn't a number as nothing", () => {
  render(
    <>
      <Meter label="Budget" value={NaN} />
      <ProgressBar label="Import" value={NaN} />
    </>,
  );
  expect(document.body.innerHTML).not.toContain("NaN");
});

it("opens cards by keyboard", async () => {
  const onAction = vi.fn();
  render(
    <Board aria-label="Tasks">
      <BoardColumn id="todo" title="To do">
        <BoardCard id="1" onAction={onAction}>
          Shoes
        </BoardCard>
      </BoardColumn>
    </Board>,
  );
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  expect(onAction).toHaveBeenCalledTimes(1);
});
