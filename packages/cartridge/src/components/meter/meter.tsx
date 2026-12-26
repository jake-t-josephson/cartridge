import {
  Label,
  Meter as RACMeter,
  type MeterProps as RACMeterProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Tone } from "../../vocabulary";

export interface MeterProps extends RACMeterProps, RefAttributes<HTMLDivElement> {
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  showValue?: boolean;
  /** You decide what the level means: 90% of a budget is a warning, 90% of a goal is good. */
  tone?: Tone;
  /** Blurs the value while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

/**
 * How full something is, such as a budget or a goal. For work in progress use
 * `ProgressBar`; for a ranked list use `BarList` from the charts.
 *
 * @example
 * <Meter label="Groceries" value={92} valueLabel="$460 of $500" tone="warning" />
 */
export function Meter({
  label,
  showValue = true,
  tone = "neutral",
  isSensitive,
  className,
  ...props
}: MeterProps) {
  return (
    <RACMeter
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-meter", cls))}
      data-tone={tone}
      data-sensitive={isSensitive || undefined}
    >
      {({ percentage, valueText }) => (
        <>
          {(label || showValue) && (
            <div className="ct-meter__header">
              {label && <Label className="ct-meter__label">{label}</Label>}
              {showValue && <span className="ct-meter__value">{valueText}</span>}
            </div>
          )}
          <div className="ct-meter__track">
            <div className="ct-meter__fill" style={{ width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RACMeter>
  );
}
