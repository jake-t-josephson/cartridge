// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { BarChart, DonutChart, LineChart } from "../charts";
import { SAFE_LINK } from "../editor/document";
import {
  ActionBar,
  AlertDialog,
  Attachment,
  Button,
  ChatInput,
  ChatMessage,
  ChatStep,
  ColorSwatchPicker,
  DatePicker,
  DateRangePicker,
  Diff,
  FormDialog,
  GridList,
  GridListItem,
  ImageField,
  Menu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuTrigger,
  Questionnaire,
  Reader,
  ReaderBlock,
  ReaderPart,
  ScheduleMonth,
  SplitView,
  SwipeView,
  ToggleButton,
  UIProvider,
} from "../index";
import { giveSizes } from "../utils/test-sizes";

beforeAll(() => giveSizes());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const pause = (ms = 30) => act(() => new Promise((done) => setTimeout(done, ms)));

it("AlertDialog still tells onCancel after an answer that closed it from outside", async () => {
  const user = userEvent.setup();
  const onCancel = vi.fn();
  function Page() {
    const [isOpen, setOpen] = useState(true);
    return (
      <>
        <button onClick={() => setOpen(true)}>open</button>
        <AlertDialog
          title="Sure?"
          isOpen={isOpen}
          onOpenChange={setOpen}
          onCancel={onCancel}
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  }
  render(<Page />);
  await user.click(screen.getByRole("button", { name: "Confirm" }));
  await pause();
  expect(onCancel).not.toHaveBeenCalled();
  await user.click(screen.getByText("open"));
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalledOnce();
});

it("ActionBar hydrates when something is picked from the start", async () => {
  const bar = (
    <ActionBar selectedCount={1} onClear={() => {}}>
      <Button>Review</Button>
    </ActionBar>
  );
  const box = document.createElement("div");
  box.innerHTML = renderToString(bar);
  const onRecoverableError = vi.fn();
  const root = await act(async () => hydrateRoot(box, bar, { onRecoverableError }));
  expect(onRecoverableError).not.toHaveBeenCalled();
  act(() => root.unmount());
});

it("a date picker's calendar has the field's name", async () => {
  const user = userEvent.setup();
  render(<DatePicker label="Due" />);
  await user.click(screen.getByRole("button"));
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
  expect(screen.getByRole("dialog", { name: /Due/ })).toBeTruthy();
  cleanup();
  render(<DateRangePicker label="Period" />);
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("dialog", { name: /Period/ })).toBeTruthy();
});

it("Diff keeps the keyboard's place when it opens folded lines", async () => {
  const user = userEvent.setup();
  const before = Array.from({ length: 30 }, (_, i) => `line ${i}`).join("\n");
  render(<Diff title="a.txt" before={before} after={`${before}\nnew`} />);
  act(() => screen.getByRole("button", { name: /unchanged/ }).focus());
  await user.keyboard("{Enter}");
  expect(document.activeElement?.textContent).toContain("line 0");
  expect(document.activeElement?.tagName).toBe("TBODY");
});

it("Attachment shows its detail when nothing failed", () => {
  render(<Attachment title="a.pdf" detail="2 MB" errorMessage={false} />);
  expect(screen.getByText("2 MB")).toBeTruthy();
});

it("ColorSwatchPicker can be cleared and follows a form's reset", async () => {
  const user = userEvent.setup();
  const colors = ["#2563EB", "#059669"];
  const picker = (value: string | null) => (
    <ColorSwatchPicker aria-label="Color" colors={colors} value={value} />
  );
  const { rerender } = render(picker("#2563EB"));
  await user.click(screen.getAllByRole("option")[1]!);
  rerender(picker(null));
  expect(screen.queryAllByRole("option", { selected: true })).toEqual([]);
  cleanup();
  const { container } = render(
    <form>
      <ColorSwatchPicker
        name="color"
        aria-label="Color"
        colors={colors}
        defaultValue="#2563EB"
      />
    </form>,
  );
  const input = container.querySelector<HTMLInputElement>("input[name=color]")!;
  await user.click(screen.getAllByRole("option")[1]!);
  expect(input.value).toBe("#059669");
  act(() => container.querySelector("form")!.reset());
  expect(input.value).toBe("#2563EB");
});

it("FormDialog can't be left with Back while it saves", async () => {
  const user = userEvent.setup();
  const onBack = vi.fn();
  render(
    <FormDialog
      title="Rename"
      isOpen
      submitLabel="Save"
      onBack={onBack}
      onSubmit={() => new Promise(() => {})}
    >
      Name
    </FormDialog>,
  );
  await user.click(screen.getByRole("button", { name: "Save" }));
  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(onBack).not.toHaveBeenCalled();
});

it("ChatStep opens when it starts to wait for a yes", () => {
  const { rerender } = render(
    <ChatStep title="Edit" isPending>
      The change
    </ChatStep>,
  );
  const head = () => screen.getByRole("button", { name: /Edit/ });
  expect(head().getAttribute("aria-expanded")).toBe("false");
  rerender(
    <ChatStep title="Edit" onApprove={() => {}}>
      The change
    </ChatStep>,
  );
  expect(head().getAttribute("aria-expanded")).toBe("true");
});

it("ChatInput says so when sending failed, and gives the text back", async () => {
  const user = userEvent.setup();
  const report = vi.fn();
  vi.stubGlobal("reportError", report);
  render(
    <ChatInput
      aria-label="Message"
      onSubmit={() => Promise.reject(new Error("offline"))}
    />,
  );
  await user.type(screen.getByRole("textbox"), "hi{Enter}");
  await pause();
  expect(report).toHaveBeenCalledOnce();
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("hi");
});

it("scrolling a list you can hold leaves long presses elsewhere alone", () => {
  render(
    <>
      <GridList aria-label="List" allowsHoldToSelect>
        <GridListItem id="1">A</GridListItem>
      </GridList>
      <a href="#x">link</a>
    </>,
  );
  const row = screen.getByRole("row");
  fireEvent.pointerDown(row, { pointerType: "touch", isPrimary: true, button: 0 });
  row.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
  expect(fireEvent.contextMenu(screen.getByText("link"))).toBe(true);
});

it("uses your words for Cancel and Remove", () => {
  render(
    <UIProvider strings={{ cancelLabel: "Annuleer", removeLabel: "Verwijder" }}>
      <ImageField label="Photo" src="/a.png" />
      <FormDialog title="Rename" isOpen submitLabel="Save" onSubmit={() => {}}>
        Name
      </FormDialog>
    </UIProvider>,
  );
  expect(screen.getByRole("button", { name: "Annuleer" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Verwijder", hidden: true })).toBeTruthy();
});

it("ToggleButton looks like the group it is in", () => {
  render(
    <ActionBar selectedCount={1} onClear={() => {}}>
      <ToggleButton>Bold</ToggleButton>
    </ActionBar>,
  );
  expect(screen.getByRole("button", { name: "Bold" }).dataset.variant).toBe("ghost");
});

it("ChatMessage shows a 0", () => {
  const { container } = render(<ChatMessage detail={0}>Hi</ChatMessage>);
  expect(container.querySelector(".ct-chat-message__detail")?.textContent).toBe("0");
});

const slices = [
  { label: "a", value: 1000 },
  { label: "b", value: 500 },
];
it("a DonutChart with a total starts at the top", () => {
  const { container } = render(
    <DonutChart aria-label="Spent" data={slices} total={4000} />,
  );
  const [first] = container.querySelectorAll(".ct-donut__arc");
  expect(first!.getAttribute("d")).toMatch(/^M(0|[\d.]+e-\d+),-/);
});

const months = [
  { m: "a", v: 1 },
  { m: "b", v: 2 },
];
it("a BarChart's pick can be cleared", () => {
  const chart = (selectedKey: string | null) => (
    <BarChart
      aria-label="Spent"
      data={months}
      x={(d) => d.m}
      y={(d) => d.v}
      showAxes={false}
      selectedKey={selectedKey}
      onSelectionChange={() => {}}
    />
  );
  const { container, rerender } = render(chart("a"));
  const marks = () => container.querySelectorAll('[class*="chart-selected"]').length;
  expect(marks()).toBeGreaterThan(0);
  rerender(chart(null));
  expect(marks()).toBe(0);
});

it("a BarChart's stepped line can be dashed", () => {
  const { container } = render(
    <BarChart
      aria-label="Spent"
      data={months}
      x={(d) => d.m}
      y={(d) => d.v}
      isStepped
      line={{ key: "plan", label: "Plan", y: () => 2, isDashed: true }}
    />,
  );
  expect(container.querySelector(".ct-line[data-dashed]")).toBeTruthy();
});

it("a LineChart draws a day without a value", () => {
  expect(() =>
    render(
      <LineChart
        aria-label="Weight"
        isZoomed
        data={[
          { d: new Date(2026, 0, 1), v: 180 },
          { d: new Date(2026, 0, 2), v: null },
        ]}
        x={(p) => p.d}
        y={(p) => p.v}
      />,
    ),
  ).not.toThrow();
});

it("MenuSection draws its items again when a dependency changes", () => {
  const items = [{ id: "x" }];
  const menu = (word: string) => (
    <MenuTrigger isOpen>
      <Button>Open</Button>
      <Menu aria-label="Menu">
        <MenuSection title="Words" items={items} dependencies={[word]}>
          {({ id }) => <MenuItem id={id}>{word}</MenuItem>}
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
  const { rerender } = render(menu("one"));
  rerender(menu("two"));
  expect(screen.getByRole("menuitem").textContent).toBe("two");
});

it("Reader keeps its Tab stop between two parts with the same label, and leaves shortcuts alone", () => {
  const text = (
    <Reader selectionMode="single">
      <ReaderBlock>
        <ReaderPart id="1" label="1">
          A
        </ReaderPart>
      </ReaderBlock>
      <ReaderBlock>
        <ReaderPart id="b1" label="1">
          B
        </ReaderPart>
      </ReaderBlock>
    </Reader>
  );
  const { container, rerender } = render(text);
  const labels = [...container.querySelectorAll<HTMLElement>(".ct-reader__label")];
  act(() => labels[1]!.focus());
  rerender(<div>{text}</div>);
  rerender(text);
  act(() => container.querySelectorAll<HTMLElement>(".ct-reader__label")[1]!.focus());
  const now = [...container.querySelectorAll<HTMLElement>(".ct-reader__label")];
  expect(now.map((label) => label.tabIndex)).toEqual([-1, 0]);
  expect(fireEvent.keyDown(now[1]!, { key: "ArrowLeft", altKey: true })).toBe(true);
  expect(fireEvent.keyDown(now[1]!, { key: "ArrowLeft" })).toBe(false);
});

it("links in a panel of an icon-only menu have no empty tooltip", async () => {
  const user = userEvent.setup();
  render(
    <NavigationMenu isIconOnly>
      <NavigationMenuTrigger label="More">
        <NavigationMenuContent>
          <NavigationMenuItem href="/rules">Rules</NavigationMenuItem>
        </NavigationMenuContent>
      </NavigationMenuTrigger>
    </NavigationMenu>,
  );
  expect(screen.getByRole("button").getAttribute("aria-controls")).toBeNull();
  await user.click(screen.getByRole("button"));
  await user.tab();
  act(() => screen.getByRole("link").focus());
  await pause(300);
  expect(document.querySelector(".ct-tooltip")).toBeNull();
});

it("SplitView says nothing when its line was only pressed", () => {
  const onChangeEnd = vi.fn();
  render(
    <SplitView aria-label="Width" onChangeEnd={onChangeEnd}>
      <p>a</p>
      <p>b</p>
    </SplitView>,
  );
  const line = screen.getByRole("slider");
  fireEvent.pointerDown(line, { button: 0, pointerId: 1 });
  fireEvent.pointerUp(line, { pointerId: 1 });
  expect(onChangeEnd).not.toHaveBeenCalled();
  expect(fireEvent.keyDown(line, { key: "ArrowLeft", altKey: true })).toBe(true);
});

it("SwipeView's buttons have a name without one from you", () => {
  render(
    <SwipeView onPrevious={() => {}} onNext={() => {}}>
      Week
    </SwipeView>,
  );
  for (const button of screen.getAllByRole("button"))
    expect(button.textContent).not.toBe("");
});

it("a question answered in words keeps its description and asks for an answer", () => {
  render(
    <Questionnaire
      questions={[{ id: "q", title: "Why?", description: "Be short", isRequired: true }]}
      onSubmit={() => {}}
    />,
  );
  const field = screen.getByRole("textbox");
  const ids = field.getAttribute("aria-describedby")!.split(" ");
  expect(ids.map((id) => document.getElementById(id)?.textContent)).toContain("Be short");
  expect(field.getAttribute("aria-required")).toBe("true");
});

it("ScheduleMonth runs no clock when it is told the day", () => {
  vi.useFakeTimers();
  render(
    <ScheduleMonth aria-label="December" month="2026-12" today="2026-12-31" items={[]} />,
  );
  expect(vi.getTimerCount()).toBe(0);
});

it("the editor's own links can't lead to another site", () => {
  for (const href of ["/\\evil.example", "//evil.example", "/\t/evil.example"])
    expect(SAFE_LINK.test(href)).toBe(false);
  expect(SAFE_LINK.test("/loot")).toBe(true);
});
