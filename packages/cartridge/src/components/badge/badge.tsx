import type { ReactNode } from "react";

type BadgeVariant = "default" | "primary" | "success" | "warning" | "serious" | "critical";
type BadgeSize = "sm" | "md";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
}

export function Badge({ children, variant = "default", size = "md" }: BadgeProps) {
  return (
    <span className="ct-badge" data-variant={variant} data-size={size}>
      {children}
    </span>
  );
}
