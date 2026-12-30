import {
  Calendar as RACCalendar,
  type CalendarProps as RACCalendarProps,
  CalendarGrid,
  CalendarCell,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarGridBody,
  Heading,
  Button,
  type DateValue,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface CalendarProps<T extends DateValue>
  extends RACCalendarProps<T>, RefAttributes<HTMLDivElement> {
  /** What to fix. Shown only while it is invalid, so set `isInvalid` too. */
  errorMessage?: ReactNode;
}

/**
 * A month that is always visible, for picking one day. In a form, use `DatePicker`.
 * Dates come from `@internationalized/date`.
 *
 * @example
 * <Calendar aria-label="Payment date" onChange={(date) => console.log(date.toString())} />
 */
export function Calendar<T extends DateValue>({
  errorMessage,
  className,
  ...props
}: CalendarProps<T>) {
  return (
    <RACCalendar
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-calendar", cls))}
    >
      <div className="ct-calendar__header">
        <Button slot="previous" className="ct-calendar__nav" aria-label="Previous month">
          <ChevronLeft size={16} aria-hidden="true" />
        </Button>
        <Heading className="ct-calendar__title" />
        <Button slot="next" className="ct-calendar__nav" aria-label="Next month">
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>
      <CalendarGrid className="ct-calendar__grid">
        <CalendarGridHeader className="ct-calendar__grid-head">
          {(day) => (
            <CalendarHeaderCell className="ct-calendar__weekday">
              {day}
            </CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <CalendarGridBody className="ct-calendar__grid-body">
          {(date) => <CalendarCell date={date} className="ct-calendar__cell" />}
        </CalendarGridBody>
      </CalendarGrid>
      {errorMessage && <p className="ct-field__error">{errorMessage}</p>}
    </RACCalendar>
  );
}
