import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export type ButtonGroupOrientation = "horizontal" | "vertical";

export interface ButtonGroupProps {
  children: ReactNode;
  orientation?: ButtonGroupOrientation;
  className?: string;
  "aria-label"?: string;
}

export function ButtonGroup({
  children,
  orientation = "horizontal",
  className,
  "aria-label": ariaLabel,
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cx("ct-button-group", className)}
      data-orientation={orientation}
    >
      {children}
    </div>
  );
}
