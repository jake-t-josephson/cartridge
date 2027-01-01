import {
  DatePicker as RACDatePicker,
  type DatePickerProps as RACDatePickerProps,
  DatePickerStateContext,
  Button,
  Popover,
  Dialog,
  Group,
  type DateValue,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import { Calendar } from "../calendar/calendar";
import { type RefAttributes, type RefObject, useContext, useRef } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import type { CalendarHeaderProps } from "../calendar/month";
import { DateClear } from "../field/date-clear";
import { DateParts } from "../field/date-parts";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";
import { Calendar as CalendarIcon } from "lucide-react";

export interface DatePickerProps<T extends DateValue>
  extends
    Omit<RACDatePickerProps<T>, "children">,
    FieldProps,
    CalendarHeaderProps,
    RefAttributes<HTMLDivElement> {
  /** How big it is */
  size?: Size;
  /** Having no date is fine: shows a button that empties it, and then `onChange` gets `null` */
  allowsEmpty?: boolean;
}

/**
 * Type or pick one date. For a start and end, use `DateRangePicker`.
 * `granularity="minute"` asks for the time too. Dates come from `@internationalized/date`.
 *
 * @example
 * <DatePicker label="Due date" onChange={(date) => console.log(date?.toString())} />
 *
 * @example
 * <DatePicker label="Birthday" allowsYearPicking allowsEmpty />
 *
 * @example
 * <DatePicker label="Starts" granularity="minute" />
 */
export function DatePicker<T extends DateValue>({
  label,
  description,
  errorMessage,
  size = "md",
  allowsEmpty = false,
  allowsYearPicking,
  className,
  ...props
}: DatePickerProps<T>) {
  const scopeAttrs = useScopeAttrs();
  const group = useRef<HTMLDivElement>(null);

  return (
    <RACDatePicker
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--date", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <Group ref={group} className="ct-field__date-group">
        <DateParts />
        {allowsEmpty && <Clear group={group} />}
        <Button className="ct-field__date-btn">
          <CalendarIcon size={16} aria-hidden="true" />
        </Button>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-popover ct-popover--calendar">
        <Dialog className="ct-popover__dialog">
          <Calendar allowsYearPicking={allowsYearPicking} />
        </Dialog>
      </Popover>
    </RACDatePicker>
  );
}

const Clear = ({ group }: { group: RefObject<HTMLDivElement | null> }) => {
  const state = useContext(DatePickerStateContext);
  return (
    <DateClear
      state={state && { value: state.value, clear: () => state.setValue(null) }}
      group={group}
    />
  );
};
