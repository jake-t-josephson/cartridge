// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UIProvider } from "../../provider/ui-provider";
import { isOn, placeDay } from "./layout";
import { Schedule, ScheduleList, ScheduleMonth, type ScheduleItem } from "./schedule";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const DAY = "2027-01-12";
const item = (extra: Partial<ScheduleItem>): ScheduleItem => ({
  id: "a",
  title: "Party",
  date: DAY,
  ...extra,
});
const span = (extra: Partial<ScheduleItem>, date = DAY) =>
  placeDay([item(extra)], date).map(({ from, to }) => [from, to]);

describe("events around midnight", () => {
  it("run to the end of the day when they end at 00:00", () => {
    expect(span({ startTime: "20:00", endTime: "00:00" })).toEqual([[1200, 1440]]);
    expect(span({ startTime: "00:00", endTime: "00:00" })).toEqual([[0, 1440]]);
  });
  it("run to the end of the day when they end earlier than they start", () => {
    expect(span({ startTime: "22:00", endTime: "02:00" })).toEqual([[1320, 1440]]);
  });
  it("fill the days in the middle, and not the one they end on at 00:00", () => {
    const trip = { startTime: "15:00", endTime: "00:00", endDate: "2027-01-14" };
    expect(span(trip)).toEqual([[900, 1440]]);
    expect(span(trip, "2027-01-13")).toEqual([[0, 1440]]);
    expect(isOn(item(trip), "2027-01-14")).toBe(false);
  });
  it("come first on the days after the one they start on", () => {
    render(
      <ScheduleList
        aria-label="Days"
        days={["2027-01-13"]}
        items={[
          item({ id: "b", title: "Lunch", date: "2027-01-13", startTime: "12:00" }),
          item({ startTime: "22:00", endTime: "02:00", endDate: "2027-01-13" }),
        ]}
        onAction={vi.fn()}
      />,
    );
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual([
      expect.stringContaining("Party"),
      expect.stringContaining("Lunch"),
    ]);
  });
});

describe("in another language", () => {
  const german = (what: React.ReactElement) =>
    render(<UIProvider locale="de-DE">{what}</UIProvider>);
  it("starts the week where the language does, or where you say", () => {
    german(<ScheduleMonth aria-label="Januar" month="2027-01" items={[]} />);
    const heads = screen.getAllByRole("columnheader");
    expect(heads[0]!.getAttribute("abbr")).toBe("Montag");
    expect(
      screen
        .getAllByRole("cell")
        .map((c) => c.textContent)
        .slice(0, 5),
    ).toEqual(["28", "29", "30", "31", "1"]);
    cleanup();
    render(
      <ScheduleMonth
        aria-label="January"
        month="2027-01"
        weekOf={DAY}
        firstDayOfWeek="mon"
        items={[]}
      />,
    );
    expect(screen.getAllByRole("cell")[0]!.textContent).toBe("11");
  });
  it("writes times the way the language does, unless you say otherwise", () => {
    const list = (props: object) => (
      <ScheduleList
        aria-label="Tage"
        days={[DAY]}
        items={[item({ startTime: "19:30" })]}
        onAction={vi.fn()}
        {...props}
      />
    );
    german(list({}));
    expect(screen.getByRole("button").textContent).toContain("19:30");
    cleanup();
    german(list({ hourCycle: 12 }));
    expect(screen.getByRole("button").textContent).toContain("7:30 PM");
  });
});

it("passes what it doesn't know on to its element", () => {
  const rest = { id: "x", style: { opacity: 0.5 }, "data-a": "b", className: "mine" };
  const refs = [
    createRef<HTMLDivElement>(),
    createRef<HTMLDivElement>(),
    createRef<HTMLTableElement>(),
  ] as const;
  render(
    <>
      <Schedule {...rest} ref={refs[0]} aria-label="1" days={[DAY]} items={[]} />
      <ScheduleList {...rest} ref={refs[1]} aria-label="2" days={[DAY]} items={[]} />
      <ScheduleMonth {...rest} ref={refs[2]} aria-label="3" month="2027-01" items={[]} />
    </>,
  );
  for (const { current } of refs) {
    expect(current!.id).toBe("x");
    expect(current!.style.opacity).toBe("0.5");
    expect(current!.dataset.a).toBe("b");
    expect(current!.classList).toContain("mine");
  }
  expect(refs[0].current!.style.getPropertyValue("--ct-schedule-days")).toBe("1");
});

describe("ScheduleMonth", () => {
  const four = ["a", "b", "c", "d"].map((id) => item({ id, title: id }));
  it("shows only the count when there is room for nothing", () => {
    render(
      <ScheduleMonth
        aria-label="January"
        month="2027-01"
        items={four}
        maxItems={0}
        onDayAction={() => {}}
        onAction={() => {}}
      />,
    );
    expect(screen.queryByRole("button", { name: "a" })).toBeNull();
    expect(screen.getByText("4 more")).toBeTruthy();
  });
  it("has no button that does nothing", () => {
    render(
      <ScheduleMonth
        aria-label="January"
        month="2027-01"
        items={four}
        onAction={() => {}}
      />,
    );
    expect(screen.queryByRole("button", { name: /more/ })).toBeNull();
    expect(screen.getByText("2 more")).toBeTruthy();
  });
  it("marks today as the date, and the open day as pressed", () => {
    render(
      <ScheduleMonth
        aria-label="January"
        month="2027-01"
        items={[]}
        today="2027-01-13"
        selectedDay={DAY}
        onDayAction={() => {}}
      />,
    );
    const day = (name: RegExp) => screen.getByRole("button", { name });
    expect(day(/January 13/).getAttribute("aria-current")).toBe("date");
    expect(day(/January 12/).getAttribute("aria-current")).toBeNull();
    expect(day(/January 12/).getAttribute("aria-pressed")).toBe("true");
  });
  it("says what the dots stand for when days can't be opened", () => {
    render(<ScheduleMonth aria-label="January" month="2027-01" items={four} isCompact />);
    expect(
      screen.getAllByRole("cell").find((c) => c.textContent?.startsWith("12"))!
        .textContent,
    ).toContain("a, b, c, d");
  });
  it("moves today along at midnight", () => {
    vi.useFakeTimers({ now: new Date(2027, 0, 12, 23, 59, 50) });
    const { container } = render(
      <ScheduleMonth aria-label="January" month="2027-01" items={[]} />,
    );
    const today = () => container.querySelector("[data-today]")!.textContent;
    expect(today()).toBe("12");
    act(() => void vi.advanceTimersByTime(60_000));
    expect(today()).toBe("13");
  });
});

it("can't be ticked when nothing listens", async () => {
  render(<Schedule aria-label="Day" days={[DAY]} items={[item({ isDone: false })]} />);
  const box = screen.getByRole("checkbox");
  expect(box.getAttribute("aria-readonly")).toBe("true");
});

it("shows only the count when a day has room for nothing without an hour", () => {
  render(
    <Schedule
      aria-label="Day"
      days={[DAY]}
      items={[item({ id: "a" }), item({ id: "b", title: "Rent" })]}
      maxItems={0}
    />,
  );
  expect(screen.queryByRole("button", { name: "Party" })).toBeNull();
  expect(screen.getByText("+2")).toBeTruthy();
});

it("still adds from a screen reader after a stretch was marked", async () => {
  const onCreate = vi.fn();
  render(<Schedule aria-label="Day" days={[DAY]} items={[]} onCreate={onCreate} />);
  const day = screen.getByRole("group", { name: "Tuesday, January 12, by hour" });
  day.getBoundingClientRect = () => ({ top: 0, height: 1440 }) as DOMRect;
  const slot = within(day).getByRole("button", { name: /3 PM$/ });
  const at = (clientY: number) => ({
    clientX: 5,
    clientY,
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    isPrimary: true,
  });
  fireEvent.pointerDown(slot, at(905));
  fireEvent.pointerMove(window, at(960));
  fireEvent.pointerUp(slot, at(960));
  fireEvent.click(slot, { detail: 1 });
  expect(onCreate).toHaveBeenCalledTimes(1);
  await act(() => new Promise((done) => setTimeout(done, 20)));
  slot.focus();
  await userEvent.keyboard("{Enter}");
  expect(onCreate).toHaveBeenCalledTimes(2);
  expect(onCreate).toHaveBeenLastCalledWith({ date: DAY, startTime: "15:00" });
});

it("makes one new item from a double press", async () => {
  const onCreate = vi.fn();
  render(<Schedule aria-label="Day" days={[DAY]} items={[]} onCreate={onCreate} />);
  await userEvent.dblClick(screen.getAllByRole("button", { name: /3 PM$/ })[0]!);
  expect(onCreate).toHaveBeenCalledTimes(1);
});

it("only makes a button of an item that does something", () => {
  const items = [{ id: "1", title: "Dentist", date: DAY, startTime: "12:00" }];
  const { rerender } = render(<Schedule aria-label="Day" days={[DAY]} items={items} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText("Dentist")).toBeTruthy();
  expect(screen.getByText("12 PM", { selector: ".ct-schedule-item__time" })).toBeTruthy();
  rerender(
    <Schedule aria-label="Day" days={[DAY]} items={items} onAction={() => undefined} />,
  );
  expect(screen.getByRole("button", { name: /Dentist/ })).toBeTruthy();
});
