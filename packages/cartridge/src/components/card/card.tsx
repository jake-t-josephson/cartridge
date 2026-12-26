import type { ReactNode, ComponentProps } from "react";
import { cx } from "../../utils/cx";

export interface CardProps extends ComponentProps<"div"> {
  /** Colour stripe along the top. */
  showStripe?: boolean;
  /** Turn off when the content should reach the edges, such as a table */
  isPadded?: boolean;
}

/**
 * Groups related content on a flat surface. It is not pressable.
 *
 * @example
 * <Card showStripe>
 *   <Meter label="Groceries" value={40} valueLabel="$200 of $500" tone="success" />
 * </Card>
 */
export function Card({ showStripe = false, isPadded = true, className, children, ...props }: CardProps) {
  const cls = cx("ct-card", className);
  return (
    <div {...props} className={cls} data-padded={isPadded || undefined}>
      {showStripe && <Stripe />}
      {children}
    </div>
  );
}

/**
 * The four-colour bar, decoration only. For the top of a card use `showStripe` on `Card`.
 *
 * @example
 * <Stripe />
 */
export function Stripe({ className, ...props }: ComponentProps<"div">) {
  const cls = cx("ct-stripe", className);
  return <div {...props} className={cls} data-stripe aria-hidden="true" />;
}
