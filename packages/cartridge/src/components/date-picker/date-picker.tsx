import {
  DatePicker as RACDatePicker,
  type DatePickerProps as RACDatePickerProps,
  Button,
  Popover,
  Dialog,
  Group,
  type DateValue,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import { Calendar } from "../calendar/calendar";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { DateParts } from "../field/date-parts";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";
import { Calendar as CalendarIcon } from "lucide-react";

export interface DatePickerProps<T extends DateValue>
  extends
    Omit<RACDatePickerProps<T>, "children">,
    FieldProps,
    RefAttributes<HTMLDivElement> {
  /** How big it is */
  size?: Size;
}

/**
 * Type or pick one date. For a start and end, use `DateRangePicker`.
 * Dates come from `@internationalized/date`.
 *
 * @example
 * <DatePicker label="Due date" onChange={(date) => console.log(date?.toString())} />
 */
export function DatePicker<T extends DateValue>({
  label,
  description,
  errorMessage,
  size = "md",
  className,
  ...props
}: DatePickerProps<T>) {
  const scopeAttrs = useScopeAttrs();

  return (
    <RACDatePicker
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--date", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <Group className="ct-field__date-group">
        <DateParts />
        <Button className="ct-field__date-btn">
          <CalendarIcon size={16} aria-hidden="true" />
        </Button>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-popover ct-popover--calendar">
        <Dialog className="ct-popover__dialog">
          <Calendar />
        </Dialog>
      </Popover>
    </RACDatePicker>
  );
}
