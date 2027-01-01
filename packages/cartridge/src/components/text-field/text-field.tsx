import {
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
  Input,
  composeRenderProps,
} from "react-aria-components";
import { Eye, EyeOff } from "lucide-react";
import { useState, type RefAttributes } from "react";
import { useStrings } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { Button } from "../button";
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
 * One line of text. With `type="password"` a button shows what was typed. Numbers go in `NumberField`, searches in `SearchField`.
 *
 * @example
 * <TextField label="Name" description="Shown on your budget" isRequired onChange={(text) => console.log(text)} />
 *
 * @example
 * <TextField label="Password" type="password" autoComplete="new-password" isRequired />
 */
export function TextField({
  label,
  description,
  errorMessage,
  size = "md",
  type,
  className,
  ...props
}: TextFieldProps) {
  const strings = useStrings();
  const [isShown, setShown] = useState(false);
  const isPassword = type === "password";
  const Icon = isShown ? EyeOff : Eye;
  return (
    <RACTextField
      {...props}
      type={isPassword && isShown ? "text" : type}
      className={composeRenderProps(className, (cls) => cx("ct-field", cls))}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      {isPassword ? (
        <div className="ct-field__secret">
          <Input className="ct-field__input" spellCheck={false} autoCapitalize="none" />
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={strings.showPasswordLabel}
            aria-pressed={isShown}
            isDisabled={props.isDisabled}
            onPress={() => setShown(!isShown)}
          >
            <Icon size={16} aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <Input className="ct-field__input" />
      )}
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RACTextField>
  );
}
