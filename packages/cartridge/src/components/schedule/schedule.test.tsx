// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UIProvider } from "../../provider/ui-provider";
import { monthWeeks, placeDay, weekOf } from "./layout";
import { Schedule, ScheduleList, ScheduleMonth } from "./schedule";

afterEach(cleanup);

const at = (id: string, startTime: string, endTime?: string, extra = {}) => ({
  id,
  title: id,
  date: "2027-01-12",
  startTime,
  endTime,
  ...extra,
});
const lanes = (...items: ReturnType<typeof at>[]) =>
  placeDay(items, "2027-01-12").map((p) => `${p.item.id} ${p.lane}/${p.lanes}`);

describe("placeDay", () => {
  it("shares the width only between items that overlap", () => {
    expect(
      lanes(
        at("a", "09:00", "10:00"),
        at("b", "09:30", "11:00"),
        at("c", "10:00", "10:30"),
        at("d", "11:00", "12:00"),
      ),
    ).toEqual(["a 0/2", "b 1/2", "c 0/2", "d 0/1"]);
  });
  it("splits a night over two days, and stops at midnight", () => {
    const night = [at("n", "22:00", "02:00", { endDate: "2027-01-13" })];
    expect(placeDay(night, "2027-01-12")[0]).toMatchObject({ from: 1320, to: 1440 });
    expect(placeDay(night, "2027-01-13")[0]).toMatchObject({ from: 0, to: 120 });
    const late = [at("n", "22:00", "00:00", { endDate: "2027-01-13" })];
    expect(placeDay(late, "2027-01-13")).toEqual([]);
  });
});

it("shows whole weeks of a month", () => {
  const weeks = monthWeeks("2027-01");
  expect([weeks[0]![0], weeks.at(-1)!.at(-1)]).toEqual(["2026-12-27", "2027-02-06"]);
  expect(monthWeeks("2026-02")).toHaveLength(4);
  expect(weekOf("2027-01-12")[0]).toBe("2027-01-10");
});

it("opens items, ticks tasks and adds at an hour", async () => {
  const user = userEvent.setup();
  const [onAction, onDoneChange, onCreate] = [vi.fn(), vi.fn(), vi.fn()];
  render(
    <Schedule
      aria-label="Week"
      days={["2027-01-12"]}
      items={[
        at("Dentist", "12:00", "13:00"),
        { id: "p", title: "Plants", date: "2027-01-12", isDone: false },
        { id: "r", title: "Rent", date: "2027-01-12", href: "/bills" },
      ]}
      {...{ onAction, onDoneChange, onCreate }}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Dentist, 12 PM to 1 PM" }));
  expect(onAction).toHaveBeenCalledWith("Dentist");
  expect(screen.getByRole("link", { name: "Rent" })).toHaveProperty("pathname", "/bills");
  await user.click(screen.getByRole("checkbox", { name: "Done: Plants" }));
  expect(onDoneChange).toHaveBeenCalledWith("p", true);
  await user.click(
    screen.getByRole("button", { name: "Add on Tuesday, January 12, 3 PM" }),
  );
  expect(onCreate).toHaveBeenCalledWith({ date: "2027-01-12", startTime: "15:00" });
});

it("folds a full day into a count that opens it", async () => {
  const onDayAction = vi.fn();
  render(
    <ScheduleMonth
      aria-label="January"
      month="2027-01"
      items={["a", "b", "c", "d"].map((id) => at(id, "09:00"))}
      onAction={vi.fn()}
      onDayAction={onDayAction}
    />,
  );
  await userEvent.click(
    screen.getByRole("button", { name: "2 more on Tuesday, January 12" }),
  );
  expect(onDayAction).toHaveBeenCalledWith("2027-01-12");
});

it("opens the day from anywhere in it when items don't open", async () => {
  const onDayAction = vi.fn();
  render(
    <ScheduleMonth
      aria-label="January"
      month="2027-01"
      items={[at("Dentist", "09:00")]}
      onDayAction={onDayAction}
    />,
  );
  expect(screen.queryByRole("button", { name: /^Dentist/ })).toBeNull();
  await userEvent.click(
    screen.getByRole("button", { name: "Tuesday, January 12, 1 item" }),
  );
  expect(onDayAction).toHaveBeenCalledWith("2027-01-12");
});

it("lists days with times on a 24-hour clock", async () => {
  const onAction = vi.fn();
  render(
    <ScheduleList
      aria-label="Next days"
      days={["2027-01-12", "2027-01-13"]}
      items={[at("Dinner", "19:00", "20:30", { detail: "Corner Cafe" })]}
      hourCycle={24}
      onAction={onAction}
    />,
  );
  const dinner = screen.getByRole("button", { name: /^Dinner/ });
  expect(dinner.textContent).toContain("19:00 – 20:30");
  expect(dinner.textContent).toContain("Corner Cafe");
  await userEvent.click(dinner);
  expect(onAction).toHaveBeenCalledWith("Dinner");
  expect(
    screen.getByRole("group", { name: "Wednesday, January 13" }).textContent,
  ).toContain("Nothing planned");
});

describe("marking a stretch of time", () => {
  const point = (y: number, pointerType: string) => ({
    clientX: 5,
    clientY: y,
    pointerId: 1,
    pointerType,
    button: 0,
    isPrimary: true,
  });
  function open() {
    const onCreate = vi.fn();
    render(
      <Schedule aria-label="Day" days={["2027-01-12"]} items={[]} onCreate={onCreate} />,
    );
    const day = screen.getByRole("group", { name: "Tuesday, January 12, by hour" });
    day.getBoundingClientRect = () => ({ top: 0, height: 1440 }) as DOMRect;
    const slot = screen.getByRole("button", {
      name: "Add on Tuesday, January 12, 3 PM",
    });
    return { onCreate, slot };
  }
  afterEach(() => vi.useRealTimers());

  it("drags with a mouse, and doesn't also press the hour", () => {
    const { onCreate, slot } = open();
    fireEvent.pointerDown(slot, point(905, "mouse"));
    fireEvent.pointerMove(window, point(932, "mouse"));
    expect(screen.getByText(/3 PM – 3:30 PM/)).toBeTruthy();
    fireEvent.pointerUp(slot, point(932, "mouse"));
    fireEvent.click(slot);
    expect(onCreate.mock.calls).toEqual([
      [{ date: "2027-01-12", startTime: "15:00", endTime: "15:30" }],
    ]);
  });

  it("drags up, and to midnight", () => {
    const { onCreate, slot } = open();
    for (const y of [812, 1500]) {
      fireEvent.pointerDown(slot, point(905, "mouse"));
      fireEvent.pointerMove(window, point(y, "mouse"));
      fireEvent.pointerUp(window, point(y, "mouse"));
    }
    expect(onCreate.mock.calls).toEqual([
      [{ date: "2027-01-12", startTime: "13:30", endTime: "15:00" }],
      [{ date: "2027-01-12", startTime: "15:00", endTime: "00:00" }],
    ]);
  });

  it("needs a hold on touch, so scrolling adds nothing", () => {
    vi.useFakeTimers();
    const { onCreate, slot } = open();
    fireEvent.pointerDown(slot, point(905, "touch"));
    fireEvent.pointerMove(window, point(960, "touch"));
    act(() => void vi.advanceTimersByTime(1000));
    fireEvent.pointerUp(window, point(960, "touch"));
    expect(onCreate).not.toHaveBeenCalled();

    fireEvent.pointerDown(slot, point(905, "touch"));
    act(() => void vi.advanceTimersByTime(400));
    expect(screen.getByText(/3 PM – 4 PM/)).toBeTruthy();
    fireEvent.pointerMove(window, point(1005, "touch"));
    fireEvent.pointerUp(window, point(1005, "touch"));
    expect(onCreate.mock.calls).toEqual([
      [{ date: "2027-01-12", startTime: "15:00", endTime: "16:45" }],
    ]);
  });

  it("lets go with Escape", () => {
    const { onCreate, slot } = open();
    fireEvent.pointerDown(slot, point(905, "mouse"));
    fireEvent.pointerMove(window, point(990, "mouse"));
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.pointerUp(window, point(990, "mouse"));
    expect(onCreate).not.toHaveBeenCalled();
  });
});

it("folds a long list without hours, and opens it", async () => {
  const items = ["a", "b", "c", "d"].map((id) => ({ id, title: id, date: "2027-01-12" }));
  render(<Schedule aria-label="Day" days={["2027-01-12"]} items={items} maxItems={3} />);
  expect(screen.queryByText("c")).toBeNull();
  await userEvent.click(
    screen.getByRole("button", { name: "+2 more on Tuesday, January 12" }),
  );
  expect(screen.getByText("d")).toBeTruthy();
  await userEvent.click(
    screen.getByRole("button", { name: "Show everything without an hour" }),
  );
  expect(screen.queryByRole("button", { name: "d" })).toBeNull();
});

it("writes days in the app's language", () => {
  render(
    <UIProvider locale="es" strings={{ addLabel: "Añadir el" }}>
      <ScheduleMonth aria-label="Mes" month="2027-01" items={[]} onDayAction={() => {}} />
    </UIProvider>,
  );
  expect(
    screen.getAllByRole("columnheader").map((day) => day.getAttribute("abbr")),
  ).toEqual(["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]);
  expect(screen.getByRole("button", { name: /^viernes, 1 de enero/ })).toBeTruthy();
});
