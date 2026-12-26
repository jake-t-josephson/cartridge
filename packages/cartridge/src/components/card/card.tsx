import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";
import { HeadingRow, type HeadingProps } from "../section/section";

export interface CardProps extends Omit<ComponentProps<"div">, "title">, HeadingProps {
  /** Colour stripe along the top. */
  showStripe?: boolean;
  /** Turn off when the content should reach the edges, such as a table */
  isPadded?: boolean;
}

/**
 * A box around related content, with a small title. It is not pressable. Without a box, use
 * `Section`.
 *
 * @example
 * <Card title="Top categories" actions={<Link href="/budgets" isQuiet>See budgets</Link>}>
 *   <Meter label="Groceries" value={40} valueLabel="$200 of $500" tone="success" />
 * </Card>
 */
export function Card({
  showStripe = false,
  isPadded = true,
  title,
  description,
  actions,
  className,
  children,
  ...props
}: CardProps) {
  const cls = cx("ct-card", className);
  return (
    <div {...props} className={cls} data-padded={isPadded || undefined}>
      {showStripe && <Stripe />}
      <HeadingRow
        title={title}
        description={description}
        actions={actions}
        level="card"
      />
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
