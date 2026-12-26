import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";

export interface ButtonGroupProps extends ComponentProps<"div"> {
  orientation?: "horizontal" | "vertical";
}

/**
 * Joins buttons for separate actions that belong together, such as back and forward.
 * Each press does something. If a choice should stay on, use `ToggleGroup`.
 *
 * @example
 * <ButtonGroup aria-label="Zoom">
 *   <Button variant="outline">In</Button>
 *   <Button variant="outline">Out</Button>
 * </ButtonGroup>
 */
export function ButtonGroup({ orientation = "horizontal", className, ...props }: ButtonGroupProps) {
  return <div role="group" {...props} className={cx("ct-button-group", className)} data-orientation={orientation} />;
}
