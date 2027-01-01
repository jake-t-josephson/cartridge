import {
  Label,
  Meter as RACMeter,
  type MeterProps as RACMeterProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size, Tone } from "../../vocabulary";

export interface MeterProps
  extends Omit<RACMeterProps, "children">, RefAttributes<HTMLDivElement> {
  /** A `ring` is for several side by side, with an icon in the middle */
  shape?: "bar" | "ring";
  /** `lg` is a big ring for one headline number */
  size?: Extract<Size, "md" | "lg">;
  /** In the middle of a ring, such as an icon */
  children?: ReactNode;
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Shows the value beside the label */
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
 *
 * @example
 * <Stack orientation="horizontal">
 *   <Meter shape="ring" label="Groceries" value={92} valueLabel="$40 left" tone="warning">🥑</Meter>
 *   <Meter shape="ring" label="Clothes" value={100} valueLabel="$12 over" tone="danger">👟</Meter>
 * </Stack>
 *
 * @example
 * <Meter shape="ring" size="lg" aria-label="Bills paid" value={60} showValue={false} />
 */
export function Meter({
  shape = "bar",
  size = "md",
  label,
  showValue = true,
  tone = "neutral",
  isSensitive,
  value,
  className,
  children,
  ...props
}: MeterProps) {
  return (
    <RACMeter
      {...props}
      value={Number.isNaN(value) ? undefined : value}
      className={composeRenderProps(className, (cls) => cx("ct-meter", cls))}
      data-tone={tone}
      data-shape={shape}
      data-size={size}
      data-sensitive={isSensitive || undefined}
    >
      {({ percentage, valueText }) => (
        <>
          {(label || showValue) && (
            <div className="ct-meter__header ct-measure__header">
              {label && (
                <Label className="ct-meter__label ct-measure__label">{label}</Label>
              )}
              {showValue && (
                <span className="ct-meter__value ct-measure__value">{valueText}</span>
              )}
            </div>
          )}
          {shape === "ring" ? (
            <div className="ct-meter__ring">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <circle className="ct-meter__ring-edge" cx="32" cy="32" r="27" />
                <circle className="ct-meter__ring-track" cx="32" cy="32" r="27" />
                {percentage !== undefined && percentage > 0 && (
                  <circle
                    className="ct-meter__ring-fill"
                    cx="32"
                    cy="32"
                    r="27"
                    pathLength="100"
                    strokeDasharray={`${percentage} 100`}
                  />
                )}
              </svg>
              {children}
            </div>
          ) : (
            <div className="ct-meter__track">
              <div className="ct-meter__fill" style={{ width: `${percentage}%` }} />
            </div>
          )}
        </>
      )}
    </RACMeter>
  );
}
