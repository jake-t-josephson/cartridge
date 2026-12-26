import {
  ToggleButtonGroup,
  type ToggleButtonGroupProps,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface ToggleGroupProps extends ToggleButtonGroupProps, RefAttributes<HTMLDivElement> {}

/**
 * A row of `ToggleButton`s where one or more stay chosen. To switch pages of content use `Tabs`.
 *
 * @example
 * <ToggleGroup aria-label="Period" selectionMode="single" disallowEmptySelection defaultSelectedKeys={["month"]}>
 *   <ToggleButton id="month">Month</ToggleButton>
 *   <ToggleButton id="year">Year</ToggleButton>
 * </ToggleGroup>
 */
export function ToggleGroup({ className, ...props }: ToggleGroupProps) {
  return <ToggleButtonGroup {...props} className={composeRenderProps(className, (cls) => cx("ct-toggle-group", cls))} />;
}
