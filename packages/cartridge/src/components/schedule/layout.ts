import { monthGrid } from "../../charts/_utils/month-grid";

export const DAY_MINUTES = 24 * 60;
const SHORTEST = 30;

export interface Timed {
  id: string;
  date: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
}

export interface Placed<T> {
  item: T;
  from: number;
  to: number;
  lane: number;
  lanes: number;
}

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const atNoon = (date: string) => new Date(`${date}T12:00`);

export function shiftDay(date: string, by: number) {
  const day = atNoon(date);
  day.setDate(day.getDate() + by);
  return isoDay(day);
}

export const minutesOf = (time: string) => {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  return hour * 60 + minute;
};

export const isOn = (item: Timed, date: string) =>
  item.date <= date && date <= (item.endDate ?? item.date);

/** Timed items of one day, side by side where they overlap. */
export function placeDay<T extends Timed>(items: T[], date: string): Placed<T>[] {
  const day = items
    .filter((item) => item.startTime && isOn(item, date))
    .map((item) => {
      const isFirst = item.date === date;
      const isLast = (item.endDate ?? item.date) === date;
      const from = isFirst ? minutesOf(item.startTime!) : 0;
      const end = isLast
        ? item.endTime
          ? minutesOf(item.endTime)
          : from + 60
        : DAY_MINUTES;
      const to = Math.min(DAY_MINUTES, Math.max(end, from + SHORTEST));
      return {
        item,
        from: Math.min(from, DAY_MINUTES - SHORTEST),
        to,
        lane: 0,
        lanes: 1,
      };
    })
    .filter(
      ({ item, from }) => from > 0 || item.endTime !== "00:00" || item.date === date,
    )
    .sort((a, b) => a.from - b.from || b.to - a.to);

  let group: Placed<T>[] = [];
  let groupEnd = -1;
  const close = () => {
    const lanes = Math.max(0, ...group.map(({ lane }) => lane)) + 1;
    for (const placed of group) placed.lanes = lanes;
  };
  for (const placed of day) {
    if (placed.from >= groupEnd) {
      close();
      group = [];
      groupEnd = -1;
    }
    const busy = new Set(group.filter(({ to }) => to > placed.from).map((p) => p.lane));
    while (busy.has(placed.lane)) placed.lane++;
    group.push(placed);
    groupEnd = Math.max(groupEnd, placed.to);
  }
  close();
  return day;
}

/** The weeks of a month in full, so the first and last week show their neighbours. */
export function monthWeeks(month: string): string[][] {
  const first = monthGrid(month)[0]!;
  const start = shiftDay(`${month}-01`, -first.findIndex((day) => day !== null));
  return Array.from({ length: monthGrid(month).length }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => shiftDay(start, w * 7 + d)),
  );
}

export function weekOf(date: string): string[] {
  const start = shiftDay(date, -atNoon(date).getDay());
  return Array.from({ length: 7 }, (_, d) => shiftDay(start, d));
}

const STEP = 15;

/** The stretch between where a drag began and where it is, in quarter hours */
export function rangeFrom(anchor: number, at: number) {
  const end = Math.max(0, Math.min(DAY_MINUTES, Math.round(at / STEP) * STEP));
  if (end < anchor) return { from: end, to: anchor };
  return { from: anchor, to: Math.max(end, anchor + STEP) };
}
