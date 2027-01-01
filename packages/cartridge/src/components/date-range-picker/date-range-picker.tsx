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
import { Button as StyledButton } from "../button";
import {
  CalendarHeader,
  CalendarMonth,
  type CalendarHeaderProps,
} from "../calendar/month";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { DateClear } from "../field/date-clear";
import { DateParts } from "../field/date-parts";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

/** A period to pick with one press, such as "Last month". */
export interface DatePreset<T extends DateValue = DateValue> {
  /** Unique within the list */
  id: string;
  /** What it's called */
  label: string;
  /** Its first and last day */
  value: { start: T; end: T };
}

export interface DateRangePickerProps<T extends DateValue>
  extends
    Omit<RACDateRangePickerProps<T>, "children">,
    FieldProps,
    CalendarHeaderProps,
    RefAttributes<HTMLDivElement> {
  /** How big it is */
  size?: Size;
  /** Having no date is fine: shows a button that empties it, and then `onChange` gets `null` */
  allowsEmpty?: boolean;
  /** Periods to pick with one press, beside the calendar, such as "This month" */
  presets?: readonly DatePreset<T>[];
}

/**
 * Type or pick a start and end date.
 *
 * @example
 * <DateRangePicker label="Period" onChange={(range) => console.log(range?.start, range?.end)} />
 *
 * @example
 * <DateRangePicker
 *   label="Period"
 *   presets={[
 *     { id: "dec", label: "December", value: { start: parseDate("2026-12-01"), end: parseDate("2026-12-31") } },
 *     { id: "year", label: "All of 2026", value: { start: parseDate("2026-01-01"), end: parseDate("2026-12-31") } },
 *   ]}
 * />
 */
export function DateRangePicker<T extends DateValue>({
  label,
  description,
  errorMessage,
  size = "md",
  allowsEmpty = false,
  allowsYearPicking,
  presets,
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
          {presets && presets.length > 0 && <Presets presets={presets} />}
          <RangeCalendar className="ct-calendar">
            <CalendarHeader allowsYearPicking={allowsYearPicking} />
            <CalendarMonth isRange />
          </RangeCalendar>
        </Dialog>
      </Popover>
    </RACDateRangePicker>
  );
}

function Presets({ presets }: { presets: readonly DatePreset[] }) {
  const state = useContext(DateRangePickerStateContext);
  const { start, end } = state?.value ?? {};
  return (
    <div className="ct-date-presets">
      {presets.map(({ id, label, value }) => (
        <StyledButton
          key={id}
          size="sm"
          variant="ghost"
          aria-pressed={
            start?.compare(value.start) === 0 && end?.compare(value.end) === 0
          }
          onPress={() => {
            state?.setValue(value);
            state?.close();
          }}
        >
          {label}
        </StyledButton>
      ))}
    </div>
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
