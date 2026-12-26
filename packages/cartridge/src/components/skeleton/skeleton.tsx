import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";

export interface SkeletonProps extends ComponentProps<"div"> {
  width?: string | number;
  height?: string | number;
  /** Corner radius, such as "50%" for a circle */
  radius?: string;
}

/**
 * A grey shape where content is about to appear. For a wait with no known shape, use `Spinner`.
 *
 * @example
 * <Skeleton width="60%" height={16} />
 */
export function Skeleton({
  width,
  height,
  radius,
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      {...props}
      className={cx("ct-skeleton", className)}
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}
