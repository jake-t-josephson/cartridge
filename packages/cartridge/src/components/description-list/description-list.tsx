import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface DescriptionListProps extends Omit<ComponentProps<"dl">, "children"> {
  /** Each fact: its `label`, and its `value` */
  items: { label: ReactNode; value: ReactNode }[];
  /** Puts each value right beside its label, without lines, for values people change in place, such as a `Badge isPressable` */
  isEditable?: boolean;
}

/**
 * Facts about one thing: a name on the left, its value on the right. For many things with
 * the same facts use `Table`.
 *
 * @example
 * <DescriptionList items={[{ label: "Transactions", value: "128" }, { label: "Budget", value: "$600.00" }]} />
 *
 * @example
 * <DescriptionList isEditable items={[{ label: "Status", value: <Badge isPressable>To do</Badge> }]} />
 */
export function DescriptionList({
  items,
  isEditable,
  className,
  ...props
}: DescriptionListProps) {
  return (
    <dl
      {...props}
      className={cx("ct-description-list", className)}
      data-editable={isEditable || undefined}
    >
      {items.map(({ label, value }, i) => (
        <div key={i}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
