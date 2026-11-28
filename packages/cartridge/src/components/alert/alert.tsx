import { Button } from "react-aria-components";
import type { ReactNode } from "react";

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function Alert({ variant = "info", title, children, onDismiss, className }: AlertProps) {
  return (
    <div
      role="alert"
      className={["ct-alert", className].filter(Boolean).join(" ")}
      data-variant={variant}
    >
      <div className="ct-alert__body">
        {title && <div className="ct-alert__title">{title}</div>}
        {children && <div className="ct-alert__content">{children}</div>}
      </div>
      {onDismiss && (
        <Button className="ct-alert__dismiss" onPress={onDismiss} aria-label="Dismiss">
          ✕
        </Button>
      )}
    </div>
  );
}
