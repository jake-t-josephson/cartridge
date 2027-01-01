import {
  DateRangePicker as RACDateRangePicker,
  type DateRangePickerProps as RACDateRangePickerProps,
  Button,
  Popover,
  Dialog,
  Group,
  RangeCalendar,
  type DateValue,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { RefAttributes } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { CalendarHeader, CalendarMonth } from "../calendar/month";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { DateParts } from "../field/date-parts";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface DateRangePickerProps<T extends DateValue>
  extends
    Omit<RACDateRangePickerProps<T>, "children">,
    FieldProps,
    RefAttributes<HTMLDivElement> {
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
        <DateParts slot="start" />
        <span className="ct-field__date-sep" aria-hidden="true">
          –
        </span>
        <DateParts slot="end" />
        <Button className="ct-field__date-btn">
          <CalendarIcon size={16} aria-hidden="true" />
        </Button>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-popover ct-popover--calendar">
        <Dialog className="ct-popover__dialog">
          <RangeCalendar className="ct-calendar">
            <CalendarHeader />
            <CalendarMonth isRange />
          </RangeCalendar>
        </Dialog>
      </Popover>
    </RACDateRangePicker>
  );
}
