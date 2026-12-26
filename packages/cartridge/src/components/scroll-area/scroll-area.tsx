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
 * <ScrollArea maxHeight={240} aria-label="Activity">Long content</ScrollArea>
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
