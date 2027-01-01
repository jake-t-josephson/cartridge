import { type RefAttributes, useState } from "react";
import {
  Input,
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
  composeRenderProps,
} from "react-aria-components";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface OneTimeCodeFieldProps
  extends
    Omit<RACTextFieldProps, "type" | "inputMode" | "maxLength" | "minLength" | "pattern">,
    FieldProps,
    RefAttributes<HTMLDivElement> {
  /** How many signs the code has */
  length?: number;
  /** Takes letters too, and makes them capitals. Without it only numbers. */
  allowsLetters?: boolean;
  /** Runs once the last sign is in, such as to send it */
  onComplete?: (code: string) => void;
  /** How big it is */
  size?: Size;
}

/**
 * The short code from a message or an app, with a box for each sign. A phone offers the code from
 * the message, and a pasted one may have spaces or dashes. For a password or any other text use
 * `TextField`.
 *
 * @example
 * <OneTimeCodeField label="Code" description="We sent it to your email" onComplete={(code) => console.log(code)} />
 */
export function OneTimeCodeField({
  label,
  description,
  errorMessage,
  length = 6,
  allowsLetters = false,
  onComplete,
  size = "md",
  value,
  defaultValue = "",
  onChange,
  className,
  ...props
}: OneTimeCodeFieldProps) {
  const clean = (text: string) =>
    text
      .replace(allowsLetters ? /[^a-z0-9]/gi : /\D/g, "")
      .toUpperCase()
      .slice(0, length);
  const [own, setOwn] = useState(() => clean(defaultValue));
  const code = clean(value ?? own);

  const change = (text: string) => {
    const next = clean(text);
    if (next === code) return;
    setOwn(next);
    onChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  return (
    <RACTextField
      autoComplete="one-time-code"
      {...props}
      value={code}
      onChange={change}
      inputMode={allowsLetters ? "text" : "numeric"}
      pattern={`${allowsLetters ? "[A-Z0-9]" : "[0-9]"}{${length}}`}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field ct-one-time-code", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <div className="ct-one-time-code__boxes">
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className="ct-one-time-code__box"
            aria-hidden="true"
            data-next={i === Math.min(code.length, length - 1) || undefined}
          >
            {code[i]}
          </span>
        ))}
        <Input
          className="ct-one-time-code__input"
          autoCapitalize="characters"
          spellCheck={false}
          onSelect={(event) => {
            const { value: text, selectionStart, selectionEnd } = event.currentTarget;
            if (selectionStart === selectionEnd && selectionEnd !== text.length)
              event.currentTarget.setSelectionRange(text.length, text.length);
          }}
        />
      </div>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RACTextField>
  );
}
