import { CalendarDate, getDayOfWeek } from "@internationalized/date";

/** The day a week starts on. The same words as `Calendar` takes. */
export type WeekDay = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

/** That day as a number, 0 for Sunday. Without a day it is the language's own. */
export const weekStart = (locale: string, day?: WeekDay) =>
  (7 - getDayOfWeek(new CalendarDate(2027, 1, 10), locale, day)) % 7;

/** The names of the days, from the first one of the week */
export const weekDays = (locale: string, start: number) =>
  Array.from({ length: 7 }, (_, n) => {
    const day = new Date(2027, 0, 10 + start + n);
    return {
      long: day.toLocaleDateString(locale, { weekday: "long" }),
      short: day.toLocaleDateString(locale, { weekday: "short" }),
    };
  });
