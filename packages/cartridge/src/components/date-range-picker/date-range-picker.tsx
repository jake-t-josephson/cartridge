import {
  DateRangePicker as RACDateRangePicker,
  type DateRangePickerProps as RACDateRangePickerProps,
  DateInput,
  DateSegment,
  Button,
  Popover,
  Group,
  RangeCalendar,
  CalendarGrid,
  CalendarCell,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarGridBody,
  Heading,
  type DateValue,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode, RefAttributes } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface DateRangePickerProps<T extends DateValue>
  extends RACDateRangePickerProps<T>, FieldProps, RefAttributes<HTMLDivElement> {
  /** How big it is */
  size?: Size;
}

/**
 * Type or pick a start and end date.
 *
 * @example
 * <DateRangePicker label="Period" onChange={(range) => console.log(range?.start, range?.end)} />
 */
export function DateRangePicker<T extends DateValue>({
  label,
  description,
  errorMessage,
  size = "md",
  className,
  ...props
}: DateRangePickerProps<T>) {
  const scopeAttrs = useScopeAttrs();

  return (
    <RACDateRangePicker
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--date", "ct-field--date-range", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <Group className="ct-field__date-group">
        <DateInput slot="start" className="ct-field__date-input">
          {(segment) => (
            <DateSegment segment={segment} className="ct-field__date-segment" />
          )}
        </DateInput>
        <span className="ct-field__date-sep" aria-hidden="true">
          –
        </span>
        <DateInput slot="end" className="ct-field__date-input">
          {(segment) => (
            <DateSegment segment={segment} className="ct-field__date-segment" />
          )}
        </DateInput>
        <Button className="ct-field__date-btn" aria-label="Open calendar">
          <CalendarIcon size={16} aria-hidden="true" />
        </Button>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-popover ct-popover--calendar">
        <RangeCalendar className="ct-calendar">
          <div className="ct-calendar__header">
            <Button
              slot="previous"
              className="ct-calendar__nav"
              aria-label="Previous month"
            >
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
              {(date) => (
                <CalendarCell
                  date={date}
                  className="ct-calendar__cell ct-calendar__cell--range"
                />
              )}
            </CalendarGridBody>
          </CalendarGrid>
        </RangeCalendar>
      </Popover>
    </RACDateRangePicker>
  );
}
