import { Button } from "react-aria-components";
import type { ComponentProps, ReactNode } from "react";
import { useContext } from "react";
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";
import { StringsContext } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { hasContent } from "../../utils/has-content";
import type { Tone } from "../../vocabulary";

export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  /** `warning` and `danger` interrupt screen readers; the others wait their turn */
  tone?: Tone;
  /** The message in a few words. The children say more. */
  title?: ReactNode;
  /** Shows a close button. You remove the alert. */
  onDismiss?: () => void;
}

const ICONS = {
  neutral: Info,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleX,
};

/**
 * A message that stays on the page, next to what it is about. For a confirmation that
 * goes away by itself, use `toastQueue`; to ask a question, use `AlertDialog`.
 *
 * @example
 * <Alert tone="danger" title="Sync failed">Your bank needs you to sign in again.</Alert>
 */
export function Alert({
  tone = "info",
  title,
  children,
  onDismiss,
  className,
  ...props
}: AlertProps) {
  const strings = useContext(StringsContext);
  const Icon = ICONS[tone];
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      {...props}
      className={cx("ct-alert", className)}
      data-tone={tone}
    >
      <Icon size={18} className="ct-alert__icon" aria-hidden="true" />
      <div className="ct-alert__body">
        {hasContent(title) && <div className="ct-alert__title">{title}</div>}
        {hasContent(children) && <div className="ct-alert__content">{children}</div>}
      </div>
      {onDismiss && (
        <Button
          className="ct-alert__dismiss"
          onPress={onDismiss}
          aria-label={strings.closeLabel}
        >
          <X size={16} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
