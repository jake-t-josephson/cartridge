import {
  Button,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  Heading,
} from "react-aria-components";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "../../utils/cx";

export function CalendarHeader() {
  return (
    <div className="ct-calendar__header">
      <Button slot="previous" className="ct-calendar__nav">
        <ChevronLeft size={16} aria-hidden="true" />
      </Button>
      <Heading className="ct-calendar__title" />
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
