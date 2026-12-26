import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";

export interface ButtonGroupProps extends ComponentProps<"div"> {
  orientation?: "horizontal" | "vertical";
}

/**
 * Joins buttons that belong together. If one stays chosen, use `ToggleGroup`.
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
