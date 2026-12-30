import { FieldError, Label, Text } from "react-aria-components";
import type { ReactNode } from "react";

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
  return (
    <>
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
    </>
  );
}
