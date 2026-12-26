import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";

export interface KbdProps extends ComponentProps<"kbd"> {}

/**
 * A key on the keyboard. In a menu use `shortcut` on `MenuItem`.
 *
 * @example
 * <Kbd>⌘K</Kbd>
 */
export function Kbd({ className, ...props }: KbdProps) {
  return <kbd {...props} className={cx("ct-kbd", className)} />;
}
