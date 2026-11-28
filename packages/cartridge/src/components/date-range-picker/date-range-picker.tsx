import {
  DateRangePicker as RACDateRangePicker,
  type DateRangePickerProps as RACDateRangePickerProps,
  DateInput,
  DateSegment,
  Button,
  Popover,
  Label,
  FieldError,
  Text,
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
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "../../utils/cx";

export interface DateRangePickerProps<T extends DateValue> extends RACDateRangePickerProps<T> {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  size?: "sm" | "md" | "lg";
}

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
      {label && <Label className="ct-field__label">{label}</Label>}
      <Group className="ct-field__date-group">
        <DateInput slot="start" className="ct-field__date-input">
          {(segment) => <DateSegment segment={segment} className="ct-field__date-segment" />}
        </DateInput>
        <span className="ct-field__date-sep" aria-hidden="true">–</span>
        <DateInput slot="end" className="ct-field__date-input">
          {(segment) => <DateSegment segment={segment} className="ct-field__date-segment" />}
        </DateInput>
        <Button className="ct-field__date-btn" aria-label="Open calendar">
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="ct-field__cal-icon">
            <rect x="1" y="3" width="14" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <line x1="1" y1="7" x2="15" y2="7" stroke="currentColor" strokeWidth="1.5" />
            <line x1="5" y1="1" x2="5" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="11" y1="1" x2="11" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </Button>
      </Group>
      {description && <Text slot="description" className="ct-field__description">{description}</Text>}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
      <Popover {...scopeAttrs} className="ct-popover ct-popover--calendar">
        <RangeCalendar className="ct-calendar">
          <div className="ct-calendar__header">
            <Button slot="previous" className="ct-calendar__nav" aria-label="Previous month"><ChevronLeft size={16} aria-hidden="true" /></Button>
            <Heading className="ct-calendar__title" />
            <Button slot="next" className="ct-calendar__nav" aria-label="Next month"><ChevronRight size={16} aria-hidden="true" /></Button>
          </div>
          <CalendarGrid className="ct-calendar__grid">
            <CalendarGridHeader className="ct-calendar__grid-head">
              {(day) => <CalendarHeaderCell className="ct-calendar__weekday">{day}</CalendarHeaderCell>}
            </CalendarGridHeader>
            <CalendarGridBody className="ct-calendar__grid-body">
              {(date) => <CalendarCell date={date} className="ct-calendar__cell" />}
            </CalendarGridBody>
          </CalendarGrid>
        </RangeCalendar>
      </Popover>
    </RACDateRangePicker>
  );
}
