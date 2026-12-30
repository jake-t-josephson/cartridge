import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";
import type { Space } from "../../vocabulary";

export interface StackProps extends ComponentProps<"div"> {
  /** `vertical` is a column, `horizontal` a row */
  orientation?: "vertical" | "horizontal";
  /** Space between the children */
  gap?: Space;
  /** Across the stack: in a row, up and down */
  align?: "start" | "center" | "end" | "baseline" | "stretch";
  /** Along the stack: in a row, left and right */
  justify?: "start" | "center" | "end" | "between";
  /** Lets a row continue on the next line */
  isWrapped?: boolean;
  /** Takes the space that is left in the stack around it */
  isGrowing?: boolean;
  /** A thin line between the children */
  isDivided?: boolean;
}

/**
 * Puts things in a column or a row with even space between them. Use it instead of writing
 * flexbox. For columns of equal width use `Grid`.
 *
 * @example
 * <Stack orientation="horizontal" justify="between" align="center">
 *   <Text isStrong>City Water</Text>
 *   <Button size="sm">Add</Button>
 * </Stack>
 *
 * @example
 * <Stack isDivided gap="sm">
 *   <Text>Checking</Text>
 *   <Text>Savings</Text>
 * </Stack>
 */
export function Stack({
  orientation = "vertical",
  gap = "md",
  align,
  justify,
  isWrapped,
  isGrowing,
  isDivided,
  className,
  ...props
}: StackProps) {
  return (
    <div
      {...props}
      className={cx("ct-stack", className)}
      data-orientation={orientation}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrapped={isWrapped || undefined}
      data-growing={isGrowing || undefined}
      data-divided={isDivided || undefined}
    />
  );
}
