import { useContext } from "react";
import { StringsContext } from "../../provider/ui-provider";

export interface SpinnerProps {
  /** Accessible label — defaults to UIProvider strings.spinnerLabel */
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function Spinner({ label, size = "md" }: SpinnerProps) {
  const strings = useContext(StringsContext);
  const ariaLabel = label ?? strings.spinnerLabel;

  return (
    <svg
      className="ct-spinner"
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
