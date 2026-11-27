import {
  Checkbox as RACCheckbox,
  type CheckboxProps as RACCheckboxProps,
  CheckboxGroup as RACCheckboxGroup,
  type CheckboxGroupProps as RACCheckboxGroupProps,
  Label,
  FieldError,
  Text,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";

export interface CheckboxProps extends RACCheckboxProps {
  /** Label text — required for accessibility (use aria-label if visually hidden) */
  children?: ReactNode;
}

export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <RACCheckbox
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-checkbox", cls].filter(Boolean).join(" "),
      )}
    >
      {composeRenderProps(children, (ch) => (
        <>
          <span className="ct-checkbox__box" aria-hidden="true">
            <svg className="ct-checkbox__check" viewBox="0 0 12 10" fill="none">
              <polyline
                points="1,5 4.5,8.5 11,1"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="ct-checkbox__dash" aria-hidden="true" />
          </span>
          {ch && <span className="ct-checkbox__label">{ch}</span>}
        </>
      ))}
    </RACCheckbox>
  );
}

// ── CheckboxGroup ─────────────────────────────────────────────────────────────

export interface CheckboxGroupProps extends RACCheckboxGroupProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  children: ReactNode;
}

export function CheckboxGroup({
  label,
  description,
  errorMessage,
  className,
  children,
  ...props
}: CheckboxGroupProps) {
  return (
    <RACCheckboxGroup
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-checkbox-group", cls].filter(Boolean).join(" "),
      )}
    >
      {label && <Label className="ct-field__label">{label}</Label>}
      {children}
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
    </RACCheckboxGroup>
  );
}
