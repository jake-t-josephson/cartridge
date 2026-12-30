import {
  Separator as RACSeparator,
  type SeparatorProps as RACSeparatorProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface SeparatorProps extends RACSeparatorProps, RefAttributes<HTMLElement> {}

/**
 * A line between groups. Works in a `Menu` and a `Menubar` too.
 *
 * @example
 * <Separator orientation="horizontal" />
 */
export function Separator({
  orientation = "horizontal",
  className,
  ...props
}: SeparatorProps) {
  return (
    <RACSeparator
      {...props}
      orientation={orientation}
      className={cx("ct-separator", className)}
      data-orientation={orientation}
    />
  );
}
