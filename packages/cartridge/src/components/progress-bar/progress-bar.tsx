import {
  ProgressBar as RACProgressBar,
  type ProgressBarProps as RACProgressBarProps,
  Label,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";

export interface ProgressBarProps
  extends Omit<RACProgressBarProps, "children">, RefAttributes<HTMLDivElement> {
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Shows the value beside the label */
  showValue?: boolean;
  /** How big it is */
  size?: Extract<Size, "sm" | "md">;
}

/**
 * How far along some work is. Leave `value` out and set `isIndeterminate` when unknown.
 * For a level such as a budget, use `Meter`.
 *
 * @example
 * <ProgressBar label="Importing" value={40} />
 */
export function ProgressBar({
  label,
  showValue = true,
  size = "md",
  value,
  className,
  ...props
}: ProgressBarProps) {
  return (
    <RACProgressBar
      {...props}
      value={Number.isNaN(value) ? undefined : value}
      className={composeRenderProps(className, (cls) => cx("ct-progress", cls))}
    >
      {({ percentage, valueText }) => (
        <>
          {(label || showValue) && (
            <div className="ct-progress__header ct-measure__header">
              {label && (
                <Label className="ct-progress__label ct-measure__label">{label}</Label>
              )}
              {showValue && (
                <span className="ct-progress__value ct-measure__value">{valueText}</span>
              )}
            </div>
          )}
          <div
            className="ct-progress__track"
            data-size={size}
            data-indeterminate={percentage === undefined || undefined}
          >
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
