import {
  Slider as RACSlider,
  type SliderProps as RACSliderProps,
  SliderTrack,
  SliderThumb,
  SliderOutput,
  Label,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";

export interface SliderProps extends RACSliderProps<number> {
  label?: ReactNode;
  showOutput?: boolean;
}

export function Slider({ label, showOutput = true, className, ...props }: SliderProps) {
  return (
    <RACSlider
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-slider", cls].filter(Boolean).join(" "),
      )}
    >
      {(label || showOutput) && (
        <div className="ct-slider__header">
          {label && <Label className="ct-slider__label">{label}</Label>}
          {showOutput && <SliderOutput className="ct-slider__output" />}
        </div>
      )}
      <SliderTrack className="ct-slider__track">
        {({ state }) => (
          <>
            <div
              className="ct-slider__fill"
              style={{ width: `${state.getThumbPercent(0) * 100}%` }}
            />
            <SliderThumb className="ct-slider__thumb" />
          </>
        )}
      </SliderTrack>
    </RACSlider>
  );
}

// ── RangeSlider (two thumbs) ─────────────────────────────────────────────────

export interface RangeSliderProps extends RACSliderProps<number[]> {
  label?: ReactNode;
  showOutput?: boolean;
}

export function RangeSlider({ label, showOutput = true, className, ...props }: RangeSliderProps) {
  return (
    <RACSlider
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-slider", cls].filter(Boolean).join(" "),
      )}
    >
      {(label || showOutput) && (
        <div className="ct-slider__header">
          {label && <Label className="ct-slider__label">{label}</Label>}
          {showOutput && <SliderOutput className="ct-slider__output" />}
        </div>
      )}
      <SliderTrack className="ct-slider__track">
        {({ state }) => (
          <>
            <div
              className="ct-slider__fill ct-slider__fill--range"
              style={{
                left: `${state.getThumbPercent(0) * 100}%`,
                width: `${(state.getThumbPercent(1) - state.getThumbPercent(0)) * 100}%`,
              }}
            />
            <SliderThumb index={0} className="ct-slider__thumb" />
            <SliderThumb index={1} className="ct-slider__thumb" />
          </>
        )}
      </SliderTrack>
    </RACSlider>
  );
}
