import {
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
  Input,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface TextFieldProps
  extends RACTextFieldProps, FieldProps, RefAttributes<HTMLDivElement> {
  /** How big it is */
  size?: Size;
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
}

/**
 * One line of text. Numbers go in `NumberField`, searches in `SearchField`.
 *
 * @example
 * <TextField label="Name" description="Shown on your budget" isRequired onChange={(text) => console.log(text)} />
 */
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
      className={composeRenderProps(className, (cls) => cx("ct-field", cls))}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <Input className="ct-field__input" />
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RACTextField>
  );
}
