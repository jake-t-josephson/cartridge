import {
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
  Label,
  TextArea as RACTextArea,
  FieldError,
  Text,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface TextAreaProps extends RACTextFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  rows?: number;
  resize?: "none" | "vertical" | "both";
  placeholder?: string;
}

export function TextArea({
  label,
  description,
  errorMessage,
  rows = 4,
  resize = "vertical",
  className,
  ...props
}: TextAreaProps) {
  return (
    <RACTextField
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--area", cls),
      )}
    >
      {label && <Label className="ct-field__label">{label}</Label>}
      <RACTextArea
        className="ct-field__textarea"
        rows={rows}
        style={{ resize }}
      />
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
    </RACTextField>
  );
}
