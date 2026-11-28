import type { ReactNode } from "react";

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
      className={["ct-button-group", className].filter(Boolean).join(" ")}
      data-orientation={orientation}
    >
      {children}
    </div>
  );
}
