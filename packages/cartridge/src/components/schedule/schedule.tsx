import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button, Link, useLocale } from "react-aria-components";
import { type CartridgeStrings, useStrings } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { ChevronDown } from "lucide-react";
import { Checkbox } from "../checkbox/checkbox";
import {
  atNoon,
  DAY_MINUTES,
  isoDay,
  isOn,
  monthWeeks,
  placeDay,
  startOn,
  weekOf,
} from "./layout";
import { useClock } from "./use-clock";
import { useRange } from "./use-range";
import { weekDays, weekStart, type WeekDay } from "../../charts/_utils/week";

/** One thing in a `Schedule` or `ScheduleMonth`. */
export interface ScheduleItem {
  id: string;
  title: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** The last day, "YYYY-MM-DD". Leave out for one day. */
  endDate?: string;
  /** "HH:MM". Leave out for something with a day and no hour. */
  startTime?: string;
  /** "HH:MM". Leave out for an hour. */
  endTime?: string;
  /** Fills it. Whose or what kind it is, such as "var(--ct-chart-2)". Say it in `description` too. */
  color?: string;
  /** An `img` or icon before the title */
  picture?: ReactNode;
  /** Read out after the title, such as "Alex, in Google Calendar" */
  description?: string;
  /** Under the title in a `ScheduleList`, such as a place or an amount */
  detail?: ReactNode;
  /** Draws an outline instead of a fill, for a second kind of item */
  isOutlined?: boolean;
  /** White with a border instead of a fill, for things that aren't events. Always so with `isDone`. */
  isQuiet?: boolean;
  /** Where pressing it goes, instead of `onAction` */
  href?: string;
  /** Gives it a checkbox. Leave out for something you can't tick off. */
  isDone?: boolean;
}

interface Actions {
  /** Pressing an item. Gets its `id`. */
  onAction?: (id: string) => void;
  /** Ticking an item that has `isDone` */
  onDoneChange?: (id: string, isDone: boolean) => void;
  /** Pressing a day's name or number. Gets "YYYY-MM-DD". */
  onDayAction?: (date: string) => void;
}

interface Clock {
  /** 24 writes 19:00 and 12 writes 7 PM. Defaults to what the language does. */
  hourCycle?: 12 | 24;
}

const pad = (n: number) => String(n).padStart(2, "0");
type ClockWords = ReturnType<typeof useClock>;
const timeAt = (minutes: number) =>
  `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
const longDay = (date: string, locale: string) =>
  atNoon(date).toLocaleDateString(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
const nameOf = (
  { title, startTime, endTime, description }: ScheduleItem,
  clock: ClockWords,
  { toLabel }: CartridgeStrings,
) =>
  [
    title,
    startTime && `${clock(startTime)}${endTime ? ` ${toLabel} ${clock(endTime)}` : ""}`,
    description,
  ]
    .filter(Boolean)
    .join(", ");

interface EntryProps extends Pick<Actions, "onAction" | "onDoneChange"> {
  clock: ClockWords;
  item: ScheduleItem;
  place?: "timed" | "listed" | "plain";
  isShort?: boolean;
  style?: CSSProperties;
}

function timeOf({ startTime, endTime }: ScheduleItem, place: string, clock: ClockWords) {
  if (!startTime) return null;
  const start = clock(startTime);
  return place === "listed" && endTime ? `${start} – ${clock(endTime)}` : start;
}

function Entry({
  item,
  place,
  isShort,
  style,
  clock,
  onAction,
  onDoneChange,
}: EntryProps) {
  const strings = useStrings();
  const { id, title, detail, color, picture, href, isOutlined, isDone, isQuiet } = item;
  const time = place && place !== "plain" ? timeOf(item, place, clock) : null;
  const inside = {
    className: "ct-schedule-item__open",
    children: (
      <>
        {picture && <span className="ct-schedule-item__image">{picture}</span>}
        <span className="ct-schedule-item__title">{title}</span>{" "}
        {time && <span className="ct-schedule-item__time">{time}</span>}
        {place === "listed" && detail && (
          <span className="ct-schedule-item__detail">{detail}</span>
        )}
      </>
    ),
  };
  const label = place === "listed" ? undefined : nameOf(item, clock, strings);
  return (
    <div
      className="ct-schedule-item"
      data-place={place}
      data-short={isShort || undefined}
      data-outlined={isOutlined || undefined}
      data-quiet={isQuiet || isDone !== undefined || undefined}
      data-done={isDone || undefined}
      style={{ "--ct-swatch": color, ...style } as CSSProperties}
    >
      {isDone !== undefined && place !== "plain" && (
        <Checkbox
          aria-label={`${strings.doneLabel}: ${title}`}
          isSelected={isDone}
          isReadOnly={!onDoneChange}
          onChange={(next) => onDoneChange?.(id, next)}
        />
      )}
      {href && place !== "plain" ? (
        <Link {...inside} aria-label={label} href={href} />
      ) : !onAction || place === "plain" ? (
        <span {...inside} />
      ) : (
        <Button {...inside} aria-label={label} onPress={() => onAction(id)} />
      )}
    </div>
  );
}

function useNow(now?: Date) {
  const [tick, setTick] = useState(() => new Date());
  const isHeld = now !== undefined;
  useEffect(() => {
    if (isHeld) return;
    const timer = setInterval(() => setTick(new Date()), 30_000);
    return () => clearInterval(timer);
  }, [isHeld]);
  return now ?? tick;
}

function useToday(today?: string) {
  const [own, setOwn] = useState(() => isoDay(new Date()));
  const isHeld = today !== undefined;
  useEffect(() => {
    if (isHeld) return;
    const timer = setInterval(() => setOwn(isoDay(new Date())), 30_000);
    return () => clearInterval(timer);
  }, [isHeld]);
  return today ?? own;
}

type Element<Tag extends "div" | "table"> = Omit<ComponentProps<Tag>, "children">;

export interface ScheduleProps extends Element<"div">, Actions, Clock {
  /** Names it for screen readers */
  "aria-label": string;
  /** The days to show side by side, "YYYY-MM-DD". One for a day, seven for a week. */
  days: string[];
  /** What to show */
  items: ScheduleItem[];
  /** The hour at the top when it opens */
  firstHour?: number;
  /** Things without an hour in a day before the rest become "+2", which opens them. Leave out for all. */
  maxItems?: number;
  /** The current time. Defaults to the clock. */
  now?: Date;
  /**
   * Pressing an empty hour. Gets the start of a new item: `date` and `startTime`. Dragging over a
   * stretch (after a hold on touch) also gives `endTime`, "00:00" for midnight. Give another way to
   * add, since keyboards skip these.
   */
  onCreate?: (item: { date: string; startTime: string; endTime?: string }) => void;
}

const SHORT = 45;
const DOUBLE_PRESS_MS = 400;
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

/**
 * Days hour by hour, with things that have no hour along the top. Overlapping items share
 * the width. Seven days fit on a phone, with short names. To read a few days use `ScheduleList`.
 *
 * @example
 * <Schedule
 *   aria-label="This week"
 *   days={["2027-01-12", "2027-01-13"]}
 *   items={[
 *     { id: "1", title: "Dentist", date: "2027-01-12", startTime: "12:00", endTime: "13:00" },
 *     { id: "2", title: "Water plants", date: "2027-01-13", isDone: false },
 *   ]}
 *   onAction={(id) => console.log(id)}
 *   onDoneChange={(id, isDone) => console.log(id, isDone)}
 * />
 */
export function Schedule({
  "aria-label": label,
  days,
  items,
  firstHour = 7,
  maxItems = Infinity,
  hourCycle,
  now: fixedNow,
  onAction,
  onDoneChange,
  onDayAction,
  onCreate,
  className,
  style,
  ...props
}: ScheduleProps) {
  const { locale } = useLocale();
  const strings = useStrings();
  const clock = useClock(hourCycle);
  const now = useNow(fixedNow);
  const today = isoDay(now);
  const hours = useRef<HTMLDivElement>(null);
  const { range, start, wasMarked } = useRange(
    hours,
    onCreate &&
      (({ date, from, to }) =>
        onCreate({ date, startTime: timeAt(from), endTime: timeAt(to) })),
  );
  const lastPress = useRef({ slot: "", at: 0 });
  const isDoublePress = (slot: string) => {
    const { slot: last, at } = lastPress.current;
    lastPress.current = { slot, at: Date.now() };
    return slot === last && Date.now() - at < DOUBLE_PRESS_MS;
  };
  const entry = { onAction, onDoneChange, clock };
  const [isAllShown, setIsAllShown] = useState(false);
  const untimedOn = (date: string) =>
    items.filter((item) => !item.startTime && isOn(item, date));
  const isLong = days.some((date) => untimedOn(date).length > maxItems);

  useLayoutEffect(() => {
    const element = hours.current;
    if (element?.parentElement)
      element.parentElement.scrollTop = (element.offsetHeight / 24) * firstHour;
  }, [firstHour]);

  return (
    <div
      {...props}
      role="group"
      aria-label={label}
      className={cx("ct-schedule", className)}
      style={{ ...style, "--ct-schedule-days": days.length } as CSSProperties}
    >
      <div className="ct-schedule__top">
        <div className="ct-schedule__corner">
          {days.some((date) => untimedOn(date).length > 0) && strings.anyTimeLabel}
          {isLong && (
            <Button
              className="ct-schedule__fold"
              aria-label={strings.untimedLabel}
              aria-expanded={isAllShown}
              onPress={() => setIsAllShown(!isAllShown)}
            >
              <ChevronDown aria-hidden />
            </Button>
          )}
        </div>
        {days.map((date) => {
          const day = atNoon(date);
          const weekday = day.toLocaleDateString(locale, { weekday: "short" });
          const own = untimedOn(date);
          const shown =
            isAllShown || own.length <= maxItems
              ? own
              : own.slice(0, Math.max(0, maxItems - 1));
          const name = (
            <>
              <span>{weekday}</span> <span>{day.getDate()}</span>
            </>
          );
          return (
            <div
              key={date}
              role="group"
              aria-label={longDay(date, locale)}
              tabIndex={onDayAction ? undefined : 0}
              className="ct-schedule__day-top"
              data-today={date === today || undefined}
            >
              {onDayAction ? (
                <Button
                  className="ct-schedule__day-name"
                  aria-label={`${weekday} ${day.getDate()}, ${longDay(date, locale)}`}
                  onPress={() => onDayAction(date)}
                >
                  {name}
                </Button>
              ) : (
                <span className="ct-schedule__day-name">{name}</span>
              )}
              {shown.map((item) => (
                <Entry key={item.id} item={item} {...entry} />
              ))}
              {shown.length < own.length && (
                <Button
                  className="ct-schedule-month__more"
                  aria-label={`+${own.length - shown.length} ${strings.moreLabel} ${longDay(date, locale)}`}
                  onPress={() => setIsAllShown(true)}
                >
                  +{own.length - shown.length}
                </Button>
              )}
            </div>
          );
        })}
      </div>
      <div ref={hours} className="ct-schedule__hours">
        <div className="ct-schedule__axis" aria-hidden="true">
          {HOURS.map((hour) => (
            <span key={hour}>{hour > 0 && clock(`${hour}:00`)}</span>
          ))}
        </div>
        {days.map((date) => (
          <div
            key={date}
            role="group"
            aria-label={`${longDay(date, locale)}, ${strings.byHourLabel}`}
            className="ct-schedule__day"
            onPointerDownCapture={(event) => start(date, event)}
          >
            {onCreate &&
              HOURS.map((hour) => (
                <Button
                  key={hour}
                  excludeFromTabOrder
                  className="ct-schedule__slot"
                  aria-label={`${strings.addLabel} ${longDay(date, locale)}, ${clock(`${hour}:00`)}`}
                  onPress={({ pointerType }) => {
                    const isPointed = !["keyboard", "virtual"].includes(pointerType);
                    const isRepeat = isPointed && isDoublePress(`${date} ${hour}`);
                    if (!isRepeat && (!isPointed || !wasMarked.current))
                      onCreate({ date, startTime: `${pad(hour)}:00` });
                  }}
                />
              ))}
            {placeDay(items, date).map(({ item, from, to, lane, lanes }) => (
              <Entry
                key={item.id}
                item={item}
                place="timed"
                isShort={to - from < SHORT}
                {...entry}
                style={{
                  insetBlockStart: `${(from / DAY_MINUTES) * 100}%`,
                  blockSize: `calc(${((to - from) / DAY_MINUTES) * 100}% - 2px)`,
                  insetInlineStart: `calc(${(lane / lanes) * 100}% + 2px)`,
                  inlineSize: `calc(${100 / lanes}% - 4px)`,
                }}
              />
            ))}
            {range?.date === date && (
              <div
                className="ct-schedule__range"
                aria-hidden="true"
                style={{
                  insetBlockStart: `${(range.from / DAY_MINUTES) * 100}%`,
                  blockSize: `${((range.to - range.from) / DAY_MINUTES) * 100}%`,
                }}
              >
                {clock(timeAt(range.from))} – {clock(timeAt(range.to))}
              </div>
            )}
            {date === today && (
              <div
                className="ct-schedule__now"
                aria-hidden="true"
                style={{
                  insetBlockStart: `${((now.getHours() * 60 + now.getMinutes()) / DAY_MINUTES) * 100}%`,
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface ScheduleMonthProps extends Element<"table">, Actions, Clock {
  /** Names it for screen readers */
  "aria-label": string;
  /** "YYYY-MM" */
  month: string;
  /** Shows only the week with this day, "YYYY-MM-DD", such as above that day's list */
  weekOf?: string;
  /** What to show */
  items: ScheduleItem[];
  /** The day that is open, "YYYY-MM-DD" */
  selectedDay?: string;
  /** Turns items into dots, for a side column or one week above a list. `onDayAction` then opens the day. */
  isCompact?: boolean;
  /** Items in a day before the rest become "2 more" */
  maxItems?: number;
  /** "YYYY-MM-DD". Defaults to the clock. */
  today?: string;
  /** The first day of the week. Defaults to the language's own, as in `Calendar`. */
  firstDayOfWeek?: WeekDay;
}

const rank = ({ startTime, isDone }: ScheduleItem) =>
  startTime ? 1 : isDone === undefined ? 0 : 2;
const byTime = (date: string) => (a: ScheduleItem, b: ScheduleItem) =>
  rank(a) - rank(b) || (startOn(a, date) ?? "").localeCompare(startOn(b, date) ?? "");
const DOTS = 3;

/**
 * Events on a calendar page, in whole weeks. On a phone leave out `onAction`, so all of a day opens
 * it. For amounts per day use `CalendarHeatmap`; to pick a date use `Calendar`.
 *
 * @example
 * <ScheduleMonth
 *   aria-label="January 2027"
 *   month="2027-01"
 *   items={[
 *     { id: "1", title: "Dentist", date: "2027-01-12", startTime: "12:00" },
 *     { id: "2", title: "Japan", date: "2027-01-20", endDate: "2027-01-28" },
 *   ]}
 *   onAction={(id) => console.log(id)}
 *   onDayAction={(date) => console.log(date)}
 * />
 *
 * @example
 * <ScheduleMonth
 *   aria-label="This week"
 *   month="2027-01"
 *   weekOf="2027-01-12"
 *   selectedDay="2027-01-12"
 *   isCompact
 *   items={[{ id: "1", title: "Dentist", date: "2027-01-12" }]}
 *   onDayAction={(date) => console.log(date)}
 * />
 */
export function ScheduleMonth({
  "aria-label": label,
  month,
  weekOf: day,
  items,
  selectedDay,
  isCompact = false,
  maxItems = 3,
  hourCycle,
  today: fixedToday,
  firstDayOfWeek,
  onAction,
  onDoneChange,
  onDayAction,
  className,
  ...props
}: ScheduleMonthProps) {
  const { locale } = useLocale();
  const strings = useStrings();
  const clock = useClock(hourCycle);
  const today = useToday(fixedToday);
  const start = weekStart(locale, firstDayOfWeek);
  const weeks = day ? [weekOf(day, start)] : monthWeeks(month, start);
  const isWholeDay = !onAction && !!onDayAction && !isCompact;
  return (
    <table
      {...props}
      className={cx("ct-schedule-month", className)}
      data-compact={isCompact || undefined}
      data-week={day ? "" : undefined}
      data-whole-day={isWholeDay || undefined}
    >
      <caption className="ct-visually-hidden">{label}</caption>
      <thead>
        <tr>
          {weekDays(locale, start).map(({ long, short }) => (
            <th key={long} scope="col" abbr={long}>
              {short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0]}>
            {week.map((date) => {
              const own = items.filter((item) => isOn(item, date)).sort(byTime(date));
              const shown =
                own.length > maxItems ? own.slice(0, Math.max(0, maxItems - 1)) : own;
              const rest = own.length - shown.length;
              const name = `${longDay(date, locale)}, ${own.length} ${own.length === 1 ? strings.itemLabel : strings.itemsLabel}`;
              const inside = (
                <>
                  <span className="ct-schedule-month__number">
                    {atNoon(date).getDate()}
                  </span>
                  {isCompact && (
                    <span className="ct-schedule-month__dots" aria-hidden="true">
                      {own.slice(0, DOTS).map((item) => (
                        <span
                          key={item.id}
                          style={{ "--ct-swatch": item.color } as CSSProperties}
                        />
                      ))}
                    </span>
                  )}
                  {isCompact && !onDayAction && own.length > 0 && (
                    <span className="ct-visually-hidden">
                      {" "}
                      {own.map(({ title }) => title).join(", ")}
                    </span>
                  )}
                </>
              );
              return (
                <td
                  key={date}
                  data-outside={(!day && !date.startsWith(month)) || undefined}
                  data-today={date === today || undefined}
                  data-selected={date === selectedDay || undefined}
                >
                  <div className="ct-schedule-month__day">
                    {onDayAction ? (
                      <Button
                        className="ct-schedule-month__open"
                        aria-label={name}
                        aria-current={date === today ? "date" : undefined}
                        aria-pressed={selectedDay ? date === selectedDay : undefined}
                        onPress={() => onDayAction(date)}
                      >
                        {inside}
                      </Button>
                    ) : (
                      <span className="ct-schedule-month__open">{inside}</span>
                    )}
                    {!isCompact &&
                      shown.map((item) => (
                        <Entry
                          key={item.id}
                          item={item}
                          place={isWholeDay ? "plain" : undefined}
                          clock={clock}
                          onAction={onAction}
                          onDoneChange={onDoneChange}
                        />
                      ))}
                    {!isCompact && (isWholeDay || !onDayAction) && rest > 0 && (
                      <span className="ct-schedule-month__more">
                        {rest} {strings.moreCountLabel}
                      </span>
                    )}
                    {!isCompact && !isWholeDay && onDayAction && rest > 0 && (
                      <Button
                        className="ct-schedule-month__more"
                        aria-label={`${rest} ${strings.moreLabel} ${longDay(date, locale)}`}
                        onPress={() => onDayAction(date)}
                      >
                        {rest} {strings.moreCountLabel}
                      </Button>
                    )}
                  </div>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export interface ScheduleListProps extends Element<"div">, Actions, Clock {
  /** Names it for screen readers */
  "aria-label": string;
  /** The days to show under each other, "YYYY-MM-DD" */
  days: string[];
  /** What to show */
  items: ScheduleItem[];
  /** The current time. Defaults to the clock. */
  now?: Date;
}

/**
 * Days under each other, with the date at the side and room for long titles. Made for a phone. To see
 * how full the hours are use `Schedule`.
 *
 * @example
 * <ScheduleList
 *   aria-label="Next days"
 *   days={["2027-01-12", "2027-01-13"]}
 *   items={[
 *     { id: "1", title: "Dentist", date: "2027-01-12", startTime: "12:00", endTime: "13:00" },
 *     { id: "2", title: "Water plants", date: "2027-01-13", detail: "Every week", isDone: false },
 *   ]}
 *   onAction={(id) => console.log(id)}
 *   onDoneChange={(id, isDone) => console.log(id, isDone)}
 * />
 */
export function ScheduleList({
  "aria-label": label,
  days,
  items,
  hourCycle,
  now: fixedNow,
  onAction,
  onDoneChange,
  onDayAction,
  className,
  ...props
}: ScheduleListProps) {
  const { locale } = useLocale();
  const strings = useStrings();
  const clock = useClock(hourCycle);
  const now = useNow(fixedNow);
  const today = isoDay(now);
  const minute = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const line = <div className="ct-schedule-list__now" aria-hidden="true" />;
  return (
    <div
      {...props}
      role="group"
      aria-label={label}
      className={cx("ct-schedule-list", className)}
    >
      {days.map((date) => {
        const day = atNoon(date);
        const weekday = day.toLocaleDateString(locale, { weekday: "short" });
        const own = items.filter((item) => isOn(item, date)).sort(byTime(date));
        const isToday = date === today;
        const next = own.findIndex(
          (item) => rank(item) === 2 || (startOn(item, date) ?? "") > minute,
        );
        const lineAt = next < 0 ? own.length : next;
        const name = (
          <>
            <span>{weekday}</span>{" "}
            <span className="ct-schedule-list__number">{day.getDate()}</span>
          </>
        );
        return (
          <div
            key={date}
            role="group"
            aria-label={longDay(date, locale)}
            className="ct-schedule-list__day"
            data-today={isToday || undefined}
          >
            {onDayAction ? (
              <Button
                className="ct-schedule-list__date"
                aria-label={`${weekday} ${day.getDate()}, ${longDay(date, locale)}`}
                onPress={() => onDayAction(date)}
              >
                {name}
              </Button>
            ) : (
              <span className="ct-schedule-list__date">{name}</span>
            )}
            <div className="ct-schedule-list__items">
              {own.length === 0 && (
                <span className="ct-schedule-list__empty">{strings.nothingPlanned}</span>
              )}
              {own.map((item, n) => (
                <Fragment key={item.id}>
                  {isToday && n === lineAt && line}
                  <Entry
                    item={item}
                    place="listed"
                    clock={clock}
                    onAction={onAction}
                    onDoneChange={onDoneChange}
                  />
                </Fragment>
              ))}
              {isToday && own.length > 0 && lineAt === own.length && line}
            </div>
          </div>
        );
      })}
    </div>
  );
}
