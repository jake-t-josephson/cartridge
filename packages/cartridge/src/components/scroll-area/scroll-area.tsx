import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";

export interface ScrollAreaProps extends ComponentProps<"div"> {
  orientation?: "vertical" | "horizontal" | "both";
  maxHeight?: string | number;
  maxWidth?: string | number;
}

/**
 * Scrolls its content inside a fixed size. Give it an `aria-label`.
 *
 * @example
 * <ScrollArea maxHeight={96} aria-label="Activity">
 *   <p>Coffee Bar, $4.50</p>
 *   <p>City Water, $60.00</p>
 *   <p>Trader Joes, $84.12</p>
 *   <p>Netflix, $22.99</p>
 *   <p>Paycheck, $2,400.00</p>
 *   <p>Rent, $1,850.00</p>
 * </ScrollArea>
 */
export function ScrollArea({ orientation = "vertical", maxHeight, maxWidth, className, style, ...props }: ScrollAreaProps) {
  return (
    <div
      // Focusable, so the keyboard can scroll it
      tabIndex={0}
      {...props}
      className={cx("ct-scroll-area", className)}
      data-orientation={orientation}
      style={{ maxHeight, maxWidth, ...style }}
    />
  );
}
