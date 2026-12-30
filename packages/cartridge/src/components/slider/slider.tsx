import {
  Label,
  Slider as RACSlider,
  SliderOutput,
  type SliderProps as RACSliderProps,
  SliderThumb,
  SliderTrack,
  Text,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface SliderProps<T extends number | number[]>
  extends RACSliderProps<T>, RefAttributes<HTMLDivElement> {
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Help text under the field */
  description?: ReactNode;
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
  className,
  ...props
}: SliderProps<T>) {
  return (
    <RACSlider
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-slider", cls))}
    >
      {(label || showValue) && (
        <div className="ct-slider__header">
          {label && <Label className="ct-slider__label">{label}</Label>}
          {showValue && (
            <SliderOutput className="ct-slider__output">
              {({ state }) =>
                state.values.map((_, i) => state.getThumbValueLabel(i)).join(" – ")
              }
            </SliderOutput>
          )}
        </div>
      )}
      <SliderTrack className="ct-slider__track">
        {({ state }) => {
          const last = state.getThumbPercent(state.values.length - 1) * 100;
          const first = state.values.length > 1 ? state.getThumbPercent(0) * 100 : 0;
          return (
            <>
              <div
                className="ct-slider__fill"
                style={{ insetInlineStart: `${first}%`, width: `${last - first}%` }}
              />
              {state.values.map((_, i) => (
                <SliderThumb key={i} index={i} className="ct-slider__thumb" />
              ))}
            </>
          );
        }}
      </SliderTrack>
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
    </RACSlider>
  );
}
