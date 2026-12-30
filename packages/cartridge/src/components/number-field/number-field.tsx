import {
  NumberField as RACNumberField,
  type NumberFieldProps as RACNumberFieldProps,
  Group,
  Input,
  Button,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface NumberFieldProps
  extends RACNumberFieldProps, FieldProps, RefAttributes<HTMLDivElement> {
  /** How big it is */
  size?: Size;
  /** Shows − and + buttons, for small counts such as sets. Leave off for money. Arrow keys always work. */
  showSteppers?: boolean;
  /** Blurs the number while `UIProvider` has `isPrivate`, until the field is focused */
  isSensitive?: boolean;
}

/**
 * An exact number. `formatOptions` handles money and percent.
 *
 * @example
 * <NumberField
 *   label="Budget"
 *   minValue={0}
 *   formatOptions={{ style: "currency", currency: "USD" }}
 *   onChange={(value) => console.log(value)}
 * />
 *
 * @example
 * <NumberField label="Sets" minValue={1} defaultValue={3} showSteppers />
 */
export function NumberField({
  label,
  description,
  errorMessage,
  size = "md",
  showSteppers = false,
  isSensitive,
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
      data-sensitive={isSensitive || undefined}
    >
      <FieldLabel>{label}</FieldLabel>
      <Group className="ct-field__group">
        {showSteppers && (
          <Button slot="decrement" className="ct-field__stepper ct-field__stepper--dec">
            −
          </Button>
        )}
        <Input className="ct-field__input" />
        {showSteppers && (
          <Button slot="increment" className="ct-field__stepper ct-field__stepper--inc">
            +
          </Button>
        )}
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RACNumberField>
  );
}
