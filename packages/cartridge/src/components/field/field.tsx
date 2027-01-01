import { FieldError, FieldErrorContext, Label, Text } from "react-aria-components";
import { useContext, type ReactNode } from "react";
import { useHeld } from "../../utils/use-held";

/** What every form field accepts. Internal: fields extend it. */
export interface FieldProps {
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Help text under the field */
  description?: ReactNode;
  /** What to fix. Shown only while the field is invalid, so set `isInvalid` too. */
  errorMessage?: ReactNode;
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return children ? <Label className="ct-field__label">{children}</Label> : null;
}

export function FieldHelp({ description, errorMessage }: Omit<FieldProps, "label">) {
  const validation = useHeld(useContext(FieldErrorContext));
  const message = useHeld(errorMessage);
  return (
    <>
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldErrorContext value={validation}>
        <FieldError className="ct-field__error">{message}</FieldError>
      </FieldErrorContext>
    </>
  );
}
