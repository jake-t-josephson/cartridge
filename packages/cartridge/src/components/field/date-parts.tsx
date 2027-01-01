import { DateInput, DateSegment } from "react-aria-components";

/** The day, month, year or time as parts to type over. */
export const DateParts = ({ slot }: { slot?: "start" | "end" }) => (
  <DateInput slot={slot} className="ct-field__date-input">
    {(segment) => <DateSegment segment={segment} className="ct-field__date-segment" />}
  </DateInput>
);
