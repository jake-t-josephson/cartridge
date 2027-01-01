import {
  Calendar as RACCalendar,
  type CalendarProps as RACCalendarProps,
  type DateValue,
  Text,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { CalendarHeader, CalendarMonth, type CalendarHeaderProps } from "./month";

export interface CalendarProps<T extends DateValue>
  extends
    Omit<RACCalendarProps<T>, "children">,
    CalendarHeaderProps,
    RefAttributes<HTMLDivElement> {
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
  allowsYearPicking,
  className,
  ...props
}: CalendarProps<T>) {
  return (
    <RACCalendar
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-calendar", cls))}
    >
      {({ state, isInvalid }) => (
        <>
          <CalendarHeader allowsYearPicking={allowsYearPicking} />
          <div className="ct-calendar__months">
            {Array.from({ length: state.visibleDuration.months ?? 1 }, (_, offset) => (
              <CalendarMonth key={offset} offset={offset} />
            ))}
          </div>
          {errorMessage && isInvalid && (
            <Text slot="errorMessage" className="ct-field__error">
              {errorMessage}
            </Text>
          )}
        </>
      )}
    </RACCalendar>
  );
}
