import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";
import { hasContent } from "../../utils/has-content";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  /** What is missing, such as "No rules yet" */
  title: ReactNode;
  /** How to get some */
  description?: ReactNode;
  /** The button that gets some */
  actions?: ReactNode;
}

/**
 * Shown where a list or chart has nothing in it yet. When something failed, use `Alert`.
 *
 * @example
 * <EmptyState title="No tags yet" description="Tags group transactions across categories." actions={<Button size="sm">New tag</Button>} />
 */
export function EmptyState({
  title,
  description,
  actions,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div {...props} className={cx("ct-empty", className)}>
      <div className="ct-empty__title">{title}</div>
      {hasContent(description) && <div>{description}</div>}
      {actions && <div className="ct-empty__actions">{actions}</div>}
    </div>
  );
}
