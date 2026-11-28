import {
  NumberField as RACNumberField,
  type NumberFieldProps as RACNumberFieldProps,
  Label,
  Group,
  Input,
  Button,
  FieldError,
  Text,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface NumberFieldProps extends RACNumberFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  size?: "sm" | "md" | "lg";
}

export function NumberField({
  label,
  description,
  errorMessage,
  size = "md",
  className,
  ...props
}: NumberFieldProps) {
  return (
    <RACNumberField
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--number", cls),
      )}
      data-size={size}
    >
      {label && <Label className="ct-field__label">{label}</Label>}
      <Group className="ct-field__group">
        <Button slot="decrement" className="ct-field__stepper ct-field__stepper--dec">−</Button>
        <Input className="ct-field__input" />
        <Button slot="increment" className="ct-field__stepper ct-field__stepper--inc">+</Button>
      </Group>
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
    </RACNumberField>
  );
}
