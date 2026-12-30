import type { CSSProperties, HTMLAttributes, RefAttributes } from "react";
import { Link, useLocale } from "react-aria-components";
import { cx } from "../../utils/cx";
import { atNoon, isoDay } from "../schedule/layout";
import { useStrings } from "../../provider/ui-provider";

export interface TimelineMark {
  id: string;
  title: string;
  /** Such as `2027-03-01` */
  date: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  /** Such as `2027-03-01` */
  startDate: string;
  /** Without one, the bar fades out: it has no end yet. */
  endDate?: string;
  /** How much is done, from 0 to 100 */
  value?: number;
  /** A few words under the title */
  detail?: string;
  /** Makes the title a link */
  href?: string;
  /** Days that matter on the way, drawn as diamonds */
  marks?: TimelineMark[];
}

export interface TimelineProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, "children">,
    RefAttributes<HTMLDivElement> {
  /** What to show */
  items: TimelineItem[];
  /** Names the timeline for screen readers */
  "aria-label": string;
  /** The day the line is on. Defaults to today. */
  today?: string;
}

const MOST_LABELS = 6;
const DAY = 86_400_000;
const yearOf = (date: string) => date.slice(0, 4);
const time = (date: string) => atNoon(date).getTime();

const dayIn = (locale: string, today: string) => (date: string) =>
  atNoon(date).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: yearOf(date) === yearOf(today) ? undefined : "numeric",
  });

function monthsOver(items: TimelineItem[], today: string) {
  const days = items.flatMap(({ startDate, endDate, marks = [] }) => [
    startDate,
    endDate ?? startDate,
    ...marks.map(({ date }) => date),
  ]);
  const sorted = [...days, today].sort();
  const first = atNoon(sorted[0]!);
  const last = atNoon(sorted.at(-1)!);
  const count =
    (last.getFullYear() - first.getFullYear()) * 12 +
    last.getMonth() -
    first.getMonth() +
    1;
  return Array.from({ length: Math.max(2, count) + 1 }, (_, i) =>
    isoDay(new Date(first.getFullYear(), first.getMonth() + i, 1, 12)),
  );
}

/**
 * What runs from one day to another, each on its own row, such as projects over a year.
 * It always fits its width. For events by hour use `Schedule`.
 *
 * @example
 * <Timeline
 *   aria-label="Projects"
 *   today="2027-02-10"
 *   items={[
 *     {
 *       id: "race",
 *       title: "Run a 5K",
 *       startDate: "2027-01-04",
 *       endDate: "2027-03-20",
 *       value: 40,
 *       detail: "4 of 10 done",
 *       href: "#race",
 *       marks: [{ id: "mile", title: "Run a mile", date: "2027-02-01" }],
 *     },
 *     { id: "garden", title: "Plant a garden", startDate: "2027-02-20" },
 *   ]}
 * />
 */
export function Timeline({
  items,
  "aria-label": label,
  today = isoDay(new Date()),
  className,
  ...props
}: TimelineProps) {
  const strings = useStrings();
  const { locale } = useLocale();
  const dayName = dayIn(locale, today);
  const months = monthsOver(items, today);
  const start = time(months[0]!);
  const span = Math.round((time(months.at(-1)!) - start) / DAY);
  const at = (date: string, plusDays = 0) =>
    `${((Math.round((time(date) - start) / DAY) + plusDays) / span) * 100}%`;
  const step = Math.ceil((months.length - 1) / MOST_LABELS);
  const labelled = months.slice(0, -1).filter((_, i) => i % step === 0);

  return (
    <div {...props} className={cx("ct-timeline", className)}>
      <div className="ct-timeline__months" aria-hidden="true">
        {labelled.map((month, i) => (
          <span
            key={month}
            className="ct-timeline__month"
            style={{ insetInlineStart: at(month) }}
          >
            {atNoon(month).toLocaleDateString(locale, {
              month: "short",
              year:
                yearOf(month) === yearOf(labelled[i - 1] ?? today)
                  ? undefined
                  : "2-digit",
            })}
          </span>
        ))}
      </div>
      <ul className="ct-timeline__rows" aria-label={label}>
        {items.map(
          ({ id, title, startDate, endDate, value, detail, href, marks = [] }) => {
            const last = endDate && endDate > startDate ? endDate : startDate;
            const done = Math.min(100, Math.max(0, value || 0));
            const days = endDate
              ? `${dayName(startDate)} ${strings.toLabel} ${dayName(last)}`
              : `${strings.fromLabel} ${dayName(startDate)}`;
            return (
              <li key={id} className="ct-timeline__row">
                <span className="ct-timeline__about">
                  {href ? (
                    <Link href={href} className="ct-timeline__name">
                      {title}
                    </Link>
                  ) : (
                    <span className="ct-timeline__name">{title}</span>
                  )}
                  <span className="ct-timeline__detail">
                    {[days, detail].filter(Boolean).join(" · ")}
                    {value !== undefined && (
                      <span className="ct-visually-hidden">
                        {" "}
                        {(done / 100).toLocaleString(locale, { style: "percent" })}
                      </span>
                    )}
                  </span>
                </span>
                <span className="ct-timeline__track">
                  {labelled.map((month) => (
                    <span
                      key={month}
                      className="ct-timeline__line"
                      style={{ insetInlineStart: at(month) }}
                    />
                  ))}
                  <span
                    className="ct-timeline__today"
                    style={{ insetInlineStart: at(today, 0.5) }}
                  />
                  <span
                    className="ct-timeline__bar"
                    data-open={!endDate || undefined}
                    style={
                      {
                        insetInlineStart: at(startDate),
                        insetInlineEnd: endDate ? `calc(100% - ${at(last, 1)})` : 0,
                        "--ct-fill": `${done}%`,
                      } as CSSProperties
                    }
                  />
                  {marks.map((mark) => (
                    <span
                      key={mark.id}
                      className="ct-timeline__mark"
                      role="img"
                      aria-label={`${mark.title}, ${dayName(mark.date)}`}
                      title={`${mark.title}, ${dayName(mark.date)}`}
                      style={{ insetInlineStart: at(mark.date, 0.5) }}
                    />
                  ))}
                </span>
              </li>
            );
          },
        )}
      </ul>
    </div>
  );
}
