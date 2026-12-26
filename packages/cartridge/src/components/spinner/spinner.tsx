import { useContext, type ComponentProps } from "react";
import { StringsContext } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";

export interface SpinnerProps extends ComponentProps<"svg"> {
  /** Accessible label — defaults to UIProvider strings.spinnerLabel */
  label?: string;
  size?: Size;
}

/**
 * Something is loading. `Button` shows its own with `isPending`.
 *
 * @example
 * <Spinner label="Loading accounts" />
 */
export function Spinner({ label, size = "md", className, ...props }: SpinnerProps) {
  const strings = useContext(StringsContext);
  const ariaLabel = label ?? strings.spinnerLabel;

  return (
    <svg
      {...props}
      className={cx("ct-spinner", className)}
      data-size={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-label={ariaLabel}
      role="img"
    >
      <circle
        className="ct-spinner__track"
        cx="12"
        cy="12"
        r="9"
        strokeWidth="2.5"
      />
      <circle
        className="ct-spinner__arc"
        cx="12"
        cy="12"
        r="9"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="20 56"
      />
    </svg>
  );
}
