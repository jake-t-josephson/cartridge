import {
  Meter as RACMeter,
  type MeterProps as RACMeterProps,
  Label,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface MeterProps extends RACMeterProps {
  label?: ReactNode;
  showValue?: boolean;
}

export function Meter({ label, showValue = true, className, ...props }: MeterProps) {
  return (
    <RACMeter
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-meter", cls))}
    >
      {({ percentage, valueText }) => {
        const level =
          percentage >= 80 ? "critical" :
          percentage >= 60 ? "warning" :
          "good";
        return (
          <>
            {(label || showValue) && (
              <div className="ct-meter__header">
                {label && <Label className="ct-meter__label">{label}</Label>}
                {showValue && <span className="ct-meter__value">{valueText}</span>}
              </div>
            )}
            <div className="ct-meter__track">
              <div
                className="ct-meter__fill"
                data-level={level}
                style={{ width: `${percentage ?? 0}%` }}
              />
            </div>
          </>
        );
      }}
    </RACMeter>
  );
}
