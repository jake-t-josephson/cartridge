import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";

export interface InputGroupProps extends ComponentProps<"div"> {}

/**
 * Joins a field with text or a button on either side. Put help text and errors below the group.
 *
 * @example
 * <InputGroup>
 *   <InputAddon>$</InputAddon>
 *   <TextField aria-label="Amount" />
 * </InputGroup>
 */
export function InputGroup({ className, ...props }: InputGroupProps) {
  return <div {...props} className={cx("ct-input-group", className)} />;
}

export interface InputAddonProps extends ComponentProps<"div"> {}

/**
 * The text beside a field in an `InputGroup`. Say the unit in the field's label too.
 *
 * @example
 * <InputGroup>
 *   <TextField aria-label="Rate, percent" />
 *   <InputAddon>%</InputAddon>
 * </InputGroup>
 */
export function InputAddon({ className, ...props }: InputAddonProps) {
  return <div {...props} className={cx("ct-input-addon", className)} />;
}
