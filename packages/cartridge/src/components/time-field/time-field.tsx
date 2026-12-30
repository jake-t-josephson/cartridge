import {
  DateInput,
  DateSegment,
  TimeField as RACTimeField,
  type TimeFieldProps as RACTimeFieldProps,
  type TimeValue,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface TimeFieldProps<T extends TimeValue>
  extends RACTimeFieldProps<T>, FieldProps, RefAttributes<HTMLDivElement> {
  /** How big the field is */
  size?: Size;
}

/**
 * Type a time of day. It follows the locale, so 3:30 PM or 15:30; set `hourCycle` to choose.
 * Times come from `@internationalized/date`: `parseTime("15:30")` makes one, and `toString()`
 * gives "15:30:00" back. For a day use `DatePicker`, which also takes a time with
 * `granularity="minute"`.
 *
 * @example
 * <TimeField label="Starts" onChange={(time) => console.log(time?.toString())} />
 */
export function TimeField<T extends TimeValue>({
  label,
  description,
  errorMessage,
  size = "md",
  className,
  ...props
}: TimeFieldProps<T>) {
  return (
    <RACTimeField
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--date", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <div className="ct-field__date-group">
        <DateInput className="ct-field__date-input">
          {(segment) => (
            <DateSegment segment={segment} className="ct-field__date-segment" />
          )}
        </DateInput>
      </div>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RACTimeField>
  );
}
