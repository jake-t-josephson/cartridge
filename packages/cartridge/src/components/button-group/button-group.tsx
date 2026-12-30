import { useMemo, type ComponentProps } from "react";
import { cx } from "../../utils/cx";
import type { Size, Variant } from "../../vocabulary";
import { ButtonLookContext } from "../button/button";

export interface ButtonGroupProps extends ComponentProps<"div"> {
  /** Side by side, or one under the other */
  orientation?: "horizontal" | "vertical";
  /** For every button inside */
  variant?: Extract<Variant, "solid" | "outline">;
  /** For every button inside */
  size?: Size;
}

/**
 * Joins buttons for separate actions that belong together, such as back and forward.
 * Each press does something. If a choice should stay on, use `ToggleGroup`.
 *
 * @example
 * <ButtonGroup aria-label="Month">
 *   <Button>Previous</Button>
 *   <Button>Next</Button>
 * </ButtonGroup>
 */
export function ButtonGroup({
  orientation = "horizontal",
  variant = "outline",
  size = "md",
  className,
  ...props
}: ButtonGroupProps) {
  const look = useMemo(() => ({ variant, size }), [variant, size]);
  return (
    <ButtonLookContext value={look}>
      <div
        role="group"
        {...props}
        className={cx("ct-button-group", className)}
        data-orientation={orientation}
      />
    </ButtonLookContext>
  );
}
