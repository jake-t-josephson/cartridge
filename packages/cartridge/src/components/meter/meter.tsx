import {
  Meter as RACMeter,
  type MeterProps as RACMeterProps,
  Label,
} from "react-aria-components";
import type { ReactNode } from "react";

export interface MeterProps extends RACMeterProps {
  label?: ReactNode;
  showValue?: boolean;
}

export function Meter({ label, showValue = true, ...props }: MeterProps) {
  return (
    <RACMeter {...props} className="ct-meter">
      {({ percentage, valueText }) => {
        const level =
          percentage >= 80 ? "critical" :
          percentage >= 60 ? "warning" :
          "good";
        return (
          <>
            {(label || showValue) && (
              <div className="ct-progress__header">
                {label && <Label className="ct-progress__label">{label}</Label>}
                {showValue && <span className="ct-progress__value">{valueText}</span>}
              </div>
            )}
            <div className="ct-progress__track">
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
