import {
  Checkbox as RACCheckbox,
  type CheckboxProps as RACCheckboxProps,
  CheckboxGroup as RACCheckboxGroup,
  type CheckboxGroupProps as RACCheckboxGroupProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface CheckboxProps extends RACCheckboxProps, RefAttributes<HTMLLabelElement> {}

/**
 * Yes or no, applied when the form is saved. For a setting that applies at once, use `Switch`.
 *
 * @example
 * <Checkbox onChange={(isSelected) => console.log(isSelected)}>Split this transaction</Checkbox>
 */
export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <RACCheckbox
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-checkbox", cls),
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

export interface CheckboxGroupProps extends RACCheckboxGroupProps, FieldProps, RefAttributes<HTMLDivElement> {
}

/**
 * Pick any number from a short list. For one choice use `RadioGroup`.
 *
 * @example
 * <CheckboxGroup label="Accounts" defaultValue={["checking"]}>
 *   <Checkbox value="checking">Checking</Checkbox>
 *   <Checkbox value="savings">Savings</Checkbox>
 * </CheckboxGroup>
 */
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
        cx("ct-checkbox-group", cls),
      )}
    >
      {composeRenderProps(children, (content) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          {content}
          <FieldHelp description={description} errorMessage={errorMessage} />
        </>
      ))}
    </RACCheckboxGroup>
  );
}
