import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface DescriptionListProps extends Omit<ComponentProps<"dl">, "children"> {
  items: { label: ReactNode; value: ReactNode }[];
}

/**
 * Facts about one thing: a name on the left, its value on the right. For many things with
 * the same facts use `Table`.
 *
 * @example
 * <DescriptionList items={[{ label: "Transactions", value: "128" }, { label: "Budget", value: "$600.00" }]} />
 */
export function DescriptionList({ items, className, ...props }: DescriptionListProps) {
  return (
    <dl {...props} className={cx("ct-description-list", className)}>
      {items.map(({ label, value }, i) => (
        <div key={i}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
