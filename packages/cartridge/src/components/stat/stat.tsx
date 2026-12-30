import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";
import { hasContent } from "../../utils/has-content";
import { useStrings } from "../../provider/ui-provider";
import type { Size, Tone } from "../../vocabulary";

export interface StatProps extends ComponentProps<"div"> {
  /** What the number is */
  label: ReactNode;
  /** The number, already written out, such as "$8,210" */
  value: ReactNode;
  /** `sm` for the numbers under a headline one */
  size?: Extract<Size, "sm" | "md">;
  /** A line under the value, such as what it is out of */
  description?: ReactNode;
  /** How it changed, such as "+12% this month" */
  delta?: ReactNode;
  /** Which way it moved. Draws the arrow. */
  direction?: "up" | "down" | "flat";
  /** Colours the change, or the value when there is no change. More spending is `up` and `danger`. */
  tone?: Tone;
  /** Blurs the value while `UIProvider` has `isPrivate`. Wrap an amount in the description in `Text isInline isSensitive`. */
  isSensitive?: boolean;
  /** A `Sparkline` */
  children?: ReactNode;
}

const ARROWS = { up: "▲", down: "▼", flat: "●" };

/**
 * One headline number. Put several in a `Grid` inside a `Card`. Direction and tone are
 * separate, because up is not always good.
 *
 * @example
 * <Stat label="Left to spend" value="$398.90" description="43% of the budget used" tone="success" />
 *
 * @example
 * <Stat label="Spending" value="$4,120" delta="12% this month" direction="up" tone="danger" />
 *
 * @example
 * <Stat label="Net worth" value="$42,180" delta="4% this month" direction="up" tone="success">
 *   <Sparkline aria-label="Net worth" data={[3, 4, 6]} x={(d) => new Date(2026, d, 1)} y={(d) => d} />
 * </Stat>
 */
export function Stat({
  label,
  value,
  description,
  delta,
  direction,
  size = "md",
  tone = "neutral",
  isSensitive,
  className,
  children,
  ...props
}: StatProps) {
  const strings = useStrings();
  const way = { up: strings.upLabel, down: strings.downLabel, flat: "" };
  return (
    <div {...props} className={cx("ct-stat", className)} data-size={size}>
      <div className="ct-stat__label">{label}</div>
      <div
        className="ct-stat__value"
        data-sensitive={isSensitive || undefined}
        data-tone={hasContent(delta) ? "neutral" : tone}
      >
        {value}
      </div>
      {hasContent(delta) && (
        <div className="ct-stat__delta" data-tone={tone}>
          {direction && <span aria-hidden="true">{ARROWS[direction]} </span>}
          {direction && way[direction] && (
            <span className="ct-visually-hidden">{way[direction]} </span>
          )}
          {delta}
        </div>
      )}
      {hasContent(description) && (
        <div className="ct-stat__description">{description}</div>
      )}
      {children}
    </div>
  );
}
