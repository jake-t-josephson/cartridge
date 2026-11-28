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
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface CalendarProps<T extends DateValue> extends RACCalendarProps<T> {
  errorMessage?: ReactNode;
}

export function Calendar<T extends DateValue>({ errorMessage, className, ...props }: CalendarProps<T>) {
  return (
    <RACCalendar
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-calendar", cls),
      )}
    >
      <div className="ct-calendar__header">
        <Button slot="previous" className="ct-calendar__nav" aria-label="Previous month">
          <svg viewBox="0 0 8 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6,1 2,6 6,11" />
          </svg>
        </Button>
        <Heading className="ct-calendar__title" />
        <Button slot="next" className="ct-calendar__nav" aria-label="Next month">
          <svg viewBox="0 0 8 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="2,1 6,6 2,11" />
          </svg>
        </Button>
      </div>
      <CalendarGrid className="ct-calendar__grid">
        <CalendarGridHeader className="ct-calendar__grid-head">
          {(day) => (
            <CalendarHeaderCell className="ct-calendar__weekday">{day}</CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <CalendarGridBody className="ct-calendar__grid-body">
          {(date) => (
            <CalendarCell date={date} className="ct-calendar__cell" />
          )}
        </CalendarGridBody>
      </CalendarGrid>
      {errorMessage && <p className="ct-field__error">{errorMessage}</p>}
    </RACCalendar>
  );
}
