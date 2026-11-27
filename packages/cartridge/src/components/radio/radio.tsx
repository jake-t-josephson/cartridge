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

export interface RadioProps extends RACRadioProps {
  children?: ReactNode;
}

export function Radio({ className, children, ...props }: RadioProps) {
  return (
    <RACRadio
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-radio", cls].filter(Boolean).join(" "),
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
        ["ct-radio-group", cls].filter(Boolean).join(" "),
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
