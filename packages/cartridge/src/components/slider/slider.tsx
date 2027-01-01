import {
  Label,
  Slider as RACSlider,
  SliderOutput,
  type SliderProps as RACSliderProps,
  SliderThumb,
  SliderTrack,
  composeRenderProps,
} from "react-aria-components";
import { useId, type CSSProperties, type ReactNode, type RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface SliderProps<T extends number | number[]>
  extends RACSliderProps<T>, RefAttributes<HTMLDivElement> {
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Help text under the field */
  description?: ReactNode;
  /** Its name in a form. A range sends two values. */
  name?: string;
  /** Shows the value beside the label */
  showValue?: boolean;
}

/**
 * Pick a rough amount by dragging. Give it two numbers for a range. When the exact
 * number matters, use `NumberField`.
 *
 * @example
 * <Slider label="Amount" defaultValue={[20, 80]} maxValue={200} onChange={(range) => console.log(range)} />
 */
export function Slider<T extends number | number[]>({
  label,
  description,
  showValue = true,
  name,
  className,
  ...props
}: SliderProps<T>) {
  const helpId = useId();
  const isRange = Array.isArray(props.value ?? props.defaultValue);
  return (
    <RACSlider
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-slider", cls))}
    >
      {(label || showValue) && (
        <div className="ct-slider__header ct-measure__header">
          {label && <Label className="ct-slider__label ct-measure__label">{label}</Label>}
          {showValue && (
            <SliderOutput className="ct-slider__output ct-measure__value">
              {({ state }) =>
                state.values.map((_, i) => state.getThumbValueLabel(i)).join(" – ")
              }
            </SliderOutput>
          )}
        </div>
      )}
      <SliderTrack className="ct-slider__track" data-range={isRange || undefined}>
        {({ state }) => {
          const last = state.getThumbPercent(state.values.length - 1) * 100;
          const first = state.values.length > 1 ? state.getThumbPercent(0) * 100 : 0;
          return (
            <>
              <div
                className="ct-slider__fill"
                style={
                  {
                    "--ct-slider-from": `${first}%`,
                    "--ct-slider-size": `${last - first}%`,
                  } as CSSProperties
                }
              />
              {state.values.map((_, i) => (
                <SliderThumb
                  key={i}
                  index={i}
                  name={name}
                  aria-label={state.values.length > 1 ? String(i + 1) : undefined}
                  aria-describedby={description ? helpId : undefined}
                  className="ct-slider__thumb"
                />
              ))}
            </>
          );
        }}
      </SliderTrack>
      {description && (
        <span id={helpId} className="ct-field__description">
          {description}
        </span>
      )}
    </RACSlider>
  );
}
