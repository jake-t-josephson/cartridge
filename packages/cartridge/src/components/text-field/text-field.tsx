import {
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
  Label,
  Input,
  FieldError,
  Text,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface TextFieldProps extends RACTextFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  size?: "sm" | "md" | "lg";
  placeholder?: string;
}

export function TextField({
  label,
  description,
  errorMessage,
  size = "md",
  className,
  ...props
}: TextFieldProps) {
  return (
    <RACTextField
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", cls),
      )}
      data-size={size}
    >
      {label && <Label className="ct-field__label">{label}</Label>}
      <Input className="ct-field__input" />
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
    </RACTextField>
  );
}
