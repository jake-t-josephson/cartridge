import {
  Button,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarMonthPicker,
  CalendarYearPicker,
  Heading,
  type Key,
} from "react-aria-components";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "../../utils/cx";

interface Choices {
  "aria-label": string;
  value: Key;
  onChange: (key: Key | null) => void;
  items: { id: number; formatted: string }[];
}

const Choice = ({ items, value, onChange, ...props }: Choices) => (
  <span className="ct-calendar__choice">
    <select
      {...props}
      value={value}
      onChange={(event) => onChange(Number(event.currentTarget.value))}
    >
      {items.map(({ id, formatted }) => (
        <option key={id} value={id}>
          {formatted}
        </option>
      ))}
    </select>
    <ChevronDown size={14} aria-hidden="true" />
  </span>
);

const YEARS = 120;

/** Internal: what every calendar accepts for its heading. */
export interface CalendarHeaderProps {
  /** Turns the month and the year into menus, for a day long ago or far ahead, such as a birthday */
  allowsYearPicking?: boolean;
}

export function CalendarHeader({ allowsYearPicking }: CalendarHeaderProps) {
  return (
    <div className="ct-calendar__header">
      <Button slot="previous" className="ct-calendar__nav">
        <ChevronLeft size={16} aria-hidden="true" />
      </Button>
      <Heading
        className={allowsYearPicking ? "ct-visually-hidden" : "ct-calendar__title"}
      />
      {allowsYearPicking && (
        <div className="ct-calendar__choices">
          <CalendarMonthPicker format="long">{Choice}</CalendarMonthPicker>
          <CalendarYearPicker visibleYears={YEARS}>{Choice}</CalendarYearPicker>
        </div>
      )}
      <Button slot="next" className="ct-calendar__nav">
        <ChevronRight size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}

export function CalendarMonth({
  offset = 0,
  isRange,
}: {
  /** How many months after the first one shown */
  offset?: number;
  isRange?: boolean;
}) {
  return (
    <CalendarGrid offset={{ months: offset }} className="ct-calendar__grid">
      <CalendarGridHeader className="ct-calendar__grid-head">
        {(day) => (
          <CalendarHeaderCell className="ct-calendar__weekday">{day}</CalendarHeaderCell>
        )}
      </CalendarGridHeader>
      <CalendarGridBody className="ct-calendar__grid-body">
        {(date) => (
          <CalendarCell
            date={date}
            className={cx("ct-calendar__cell", isRange && "ct-calendar__cell--range")}
          />
        )}
      </CalendarGridBody>
    </CalendarGrid>
  );
}
