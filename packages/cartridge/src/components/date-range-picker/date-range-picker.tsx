import {
  DateRangePicker as RACDateRangePicker,
  type DateRangePickerProps as RACDateRangePickerProps,
  DateRangePickerStateContext,
  Button,
  Popover,
  Dialog,
  Group,
  RangeCalendar,
  type DateValue,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import { type RefAttributes, type RefObject, useContext, useRef } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { CalendarHeader, CalendarMonth } from "../calendar/month";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { DateClear } from "../field/date-clear";
import { DateParts } from "../field/date-parts";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface DateRangePickerProps<T extends DateValue>
  extends
    Omit<RACDateRangePickerProps<T>, "children">,
    FieldProps,
    RefAttributes<HTMLDivElement> {
  /** How big it is */
  size?: Size;
  /** Having no date is fine: shows a button that empties it, and then `onChange` gets `null` */
  allowsEmpty?: boolean;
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
  allowsEmpty = false,
  className,
  ...props
}: DateRangePickerProps<T>) {
  const scopeAttrs = useScopeAttrs();
  const group = useRef<HTMLDivElement>(null);

  return (
    <RACDateRangePicker
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--date", "ct-field--date-range", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <Group ref={group} className="ct-field__date-group">
        <DateParts slot="start" />
        <span className="ct-field__date-sep" aria-hidden="true">
          –
        </span>
        <DateParts slot="end" />
        <div className="ct-field__date-actions">
          {allowsEmpty && <Clear group={group} />}
          <Button className="ct-field__date-btn">
            <CalendarIcon size={16} aria-hidden="true" />
          </Button>
        </div>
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

const Clear = ({ group }: { group: RefObject<HTMLDivElement | null> }) => {
  const state = useContext(DateRangePickerStateContext);
  return (
    <DateClear
      state={state && { value: state.value?.start, clear: () => state.setValue(null) }}
      group={group}
    />
  );
};
