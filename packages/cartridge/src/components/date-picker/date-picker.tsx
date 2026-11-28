import {
  DatePicker as RACDatePicker,
  type DatePickerProps as RACDatePickerProps,
  DateInput,
  DateSegment,
  Button,
  Popover,
  Label,
  FieldError,
  Text,
  Group,
  type DateValue,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import { Calendar } from "../calendar/calendar";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";
import { Calendar as CalendarIcon } from "lucide-react";

export interface DatePickerProps<T extends DateValue> extends RACDatePickerProps<T> {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  size?: "sm" | "md" | "lg";
}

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
      {label && <Label className="ct-field__label">{label}</Label>}
      <Group className="ct-field__date-group">
        <DateInput className="ct-field__date-input">
          {(segment) => (
            <DateSegment segment={segment} className="ct-field__date-segment" />
          )}
        </DateInput>
        <Button className="ct-field__date-btn" aria-label="Open calendar">
          <CalendarIcon size={16} aria-hidden="true" />
        </Button>
      </Group>
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
      <Popover {...scopeAttrs} className="ct-popover ct-popover--calendar">
        <Calendar />
      </Popover>
    </RACDatePicker>
  );
}
