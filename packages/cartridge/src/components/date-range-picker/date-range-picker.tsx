import {
  DateRangePicker as RACDateRangePicker,
  type DateRangePickerProps as RACDateRangePickerProps,
  DateInput,
  DateSegment,
  Button,
  Popover,
  Group,
  RangeCalendar,
  type DateValue,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode, RefAttributes } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { CalendarHeader, CalendarMonth } from "../calendar/month";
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
        <Button className="ct-field__date-btn">
          <CalendarIcon size={16} aria-hidden="true" />
        </Button>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-popover ct-popover--calendar">
        <RangeCalendar className="ct-calendar">
          <CalendarHeader />
          <CalendarMonth isRange />
        </RangeCalendar>
      </Popover>
    </RACDateRangePicker>
  );
}
