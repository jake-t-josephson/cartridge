import {
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
  TextArea as RACTextArea,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface TextAreaProps
  extends
    Omit<RACTextFieldProps, "type" | "pattern">,
    FieldProps,
    RefAttributes<HTMLDivElement> {
  /** How big the field is */
  size?: Size;
  /** How many lines tall it is at first */
  rows?: number;
  /** Which way people can drag it bigger */
  resize?: "none" | "vertical" | "both";
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
}

/**
 * Several lines of text. For one line use `TextField`.
 *
 * @example
 * <TextArea label="Notes" onChange={(text) => console.log(text)} />
 */
export function TextArea({
  label,
  description,
  errorMessage,
  size = "md",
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
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <RACTextArea className="ct-field__textarea" rows={rows} style={{ resize }} />
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RACTextField>
  );
}
