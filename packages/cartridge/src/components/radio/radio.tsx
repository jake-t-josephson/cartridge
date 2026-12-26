import {
  Radio as RACRadio,
  type RadioProps as RACRadioProps,
  RadioGroup as RACRadioGroup,
  type RadioGroupProps as RACRadioGroupProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface RadioProps extends RACRadioProps, RefAttributes<HTMLLabelElement> {}

/**
 * One choice in a `RadioGroup`.
 *
 * @example
 * <RadioGroup label="Repeats">
 *   <Radio value="monthly">Monthly</Radio>
 * </RadioGroup>
 */
export function Radio({ className, children, ...props }: RadioProps) {
  return (
    <RACRadio
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-radio", cls),
      )}
    >
      {composeRenderProps(children, (content) => (
        <>
          <span className="ct-radio__dot" aria-hidden="true" />
          {content && <span className="ct-radio__label">{content}</span>}
        </>
      ))}
    </RACRadio>
  );
}

export interface RadioGroupProps extends RACRadioGroupProps, FieldProps, RefAttributes<HTMLDivElement> {
}

/**
 * Pick one from a few choices that should all be visible. For many, use `Select`.
 *
 * @example
 * <RadioGroup label="Repeats" defaultValue="monthly" onChange={(value) => console.log(value)}>
 *   <Radio value="weekly">Weekly</Radio>
 *   <Radio value="monthly">Monthly</Radio>
 * </RadioGroup>
 */
export function RadioGroup({
  label,
  description,
  errorMessage,
  orientation = "vertical",
  className,
  children,
  ...props
}: RadioGroupProps) {
  return (
    <RACRadioGroup
      {...props}
      orientation={orientation}
      className={composeRenderProps(className, (cls) =>
        cx("ct-radio-group", cls),
      )}
    >
      {composeRenderProps(children, (content) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          <div className="ct-radio-group__list" data-orientation={orientation}>{content}</div>
          <FieldHelp description={description} errorMessage={errorMessage} />
        </>
      ))}
    </RACRadioGroup>
  );
}
