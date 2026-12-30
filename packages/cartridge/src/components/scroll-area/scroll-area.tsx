import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";

export interface ScrollAreaProps extends ComponentProps<"div"> {
  /** Which way it scrolls */
  orientation?: "vertical" | "horizontal" | "both";
  /** It scrolls when the content is taller than this */
  maxHeight?: string | number;
  /** It scrolls when the content is wider than this */
  maxWidth?: string | number;
}

/**
 * Scrolls its content inside a fixed size. Give it an `aria-label`.
 *
 * @example
 * <ScrollArea maxHeight={96} aria-label="Activity">
 *   <Text>Coffee Bar, $4.50</Text>
 *   <Text>City Water, $60.00</Text>
 *   <Text>Trader Joes, $84.12</Text>
 *   <Text>Netflix, $22.99</Text>
 *   <Text>Paycheck, $2,400.00</Text>
 *   <Text>Rent, $1,850.00</Text>
 * </ScrollArea>
 */
export function ScrollArea({
  orientation = "vertical",
  maxHeight,
  maxWidth,
  className,
  style,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      tabIndex={0}
      role={props["aria-label"] || props["aria-labelledby"] ? "region" : undefined}
      {...props}
      className={cx("ct-scroll-area", className)}
      data-orientation={orientation}
      style={{ maxHeight, maxWidth, ...style }}
    />
  );
}
