import { Button } from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";
import { X } from "lucide-react";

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
      className={cx("ct-alert", className)}
      data-variant={variant}
    >
      <div className="ct-alert__body">
        {title && <div className="ct-alert__title">{title}</div>}
        {children && <div className="ct-alert__content">{children}</div>}
      </div>
      {onDismiss && (
        <Button className="ct-alert__dismiss" onPress={onDismiss} aria-label="Dismiss">
          <X size={16} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
