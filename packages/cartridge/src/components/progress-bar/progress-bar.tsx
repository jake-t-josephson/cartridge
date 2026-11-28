import {
  ProgressBar as RACProgressBar,
  type ProgressBarProps as RACProgressBarProps,
  Label,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface ProgressBarProps extends RACProgressBarProps {
  label?: ReactNode;
  /** Show numeric value label alongside the bar */
  showValue?: boolean;
  size?: "sm" | "md";
}

export function ProgressBar({ label, showValue = false, size = "md", className, ...props }: ProgressBarProps) {
  return (
    <RACProgressBar
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-progress", cls))}
    >
      {({ percentage, valueText }) => (
        <>
          {(label || showValue) && (
            <div className="ct-progress__header">
              {label && <Label className="ct-progress__label">{label}</Label>}
              {showValue && <span className="ct-progress__value">{valueText}</span>}
            </div>
          )}
          <div className="ct-progress__track" data-size={size} data-indeterminate={percentage === undefined || undefined}>
            <div
              className="ct-progress__fill"
              style={percentage !== undefined ? { width: `${percentage}%` } : undefined}
            />
          </div>
        </>
      )}
    </RACProgressBar>
  );
}
