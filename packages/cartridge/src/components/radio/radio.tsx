import {
  Radio as RACRadio,
  type RadioProps as RACRadioProps,
  RadioGroup as RACRadioGroup,
  type RadioGroupProps as RACRadioGroupProps,
  Label,
  FieldError,
  Text,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface RadioProps extends RACRadioProps {
  children?: ReactNode;
}

export function Radio({ className, children, ...props }: RadioProps) {
  return (
    <RACRadio
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-radio", cls),
      )}
    >
      <span className="ct-radio__dot" aria-hidden="true" />
      {children && <span className="ct-radio__label">{children}</span>}
    </RACRadio>
  );
}

export interface RadioGroupProps extends RACRadioGroupProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  children: ReactNode;
  orientation?: "vertical" | "horizontal";
}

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
      {label && <Label className="ct-field__label">{label}</Label>}
      <div className="ct-radio-group__list" data-orientation={orientation}>
        {children}
      </div>
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
    </RACRadioGroup>
  );
}
