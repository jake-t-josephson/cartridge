import {
  ToggleButtonGroup,
  type ToggleButtonGroupProps,
  composeRenderProps,
} from "react-aria-components";
import { useMemo, type RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { ButtonLookContext } from "../button/button";

export interface ToggleGroupProps
  extends ToggleButtonGroupProps, RefAttributes<HTMLDivElement> {
  /** For every button inside */
  size?: Size;
}

/**
 * A row of `ToggleButton`s where one or more stay chosen. For separate actions use `ButtonGroup`. To switch pages of content use `Tabs`.
 *
 * @example
 * <ToggleGroup aria-label="Period" selectionMode="single" disallowEmptySelection defaultSelectedKeys={["month"]}>
 *   <ToggleButton id="month">Month</ToggleButton>
 *   <ToggleButton id="year">Year</ToggleButton>
 * </ToggleGroup>
 */
export function ToggleGroup({ size = "md", className, ...props }: ToggleGroupProps) {
  const look = useMemo(() => ({ size }), [size]);
  return (
    <ButtonLookContext value={look}>
      <ToggleButtonGroup
        {...props}
        className={composeRenderProps(className, (cls) => cx("ct-button-group", cls))}
      />
    </ButtonLookContext>
  );
}
