import {
  ToggleButtonGroup,
  type Key,
  type ToggleButtonGroupProps,
  composeRenderProps,
} from "react-aria-components";
import { useMemo, useRef, type RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { ButtonLookContext } from "../button/button";
import type { OwnedByPicks, PickMode, PickProps } from "../field/picks";

export interface ToggleGroupProps<M extends PickMode = "single">
  extends
    Omit<
      ToggleButtonGroupProps,
      OwnedByPicks | "disallowEmptySelection" | "selectedKeys" | "defaultSelectedKeys"
    >,
    PickProps<M>,
    RefAttributes<HTMLDivElement> {
  /** For every button inside */
  size?: Size;
}

const keysOf = (value: Key | readonly Key[] | null | undefined) =>
  value === undefined ? undefined : value === null ? [] : [value].flat();

/**
 * A row of `ToggleButton`s where one stays chosen. Read it with `value` and `onChange`, like a
 * `Select`. With `selectionMode="multiple"` any number stay chosen and `value` is an array. For separate actions use
 * `ButtonGroup`. To switch pages of content use `Tabs`.
 *
 * @example
 * <ToggleGroup aria-label="Period" defaultValue="month" onChange={(id) => console.log(id)}>
 *   <ToggleButton id="month">Month</ToggleButton>
 *   <ToggleButton id="year">Year</ToggleButton>
 * </ToggleGroup>
 *
 * @example
 * <ToggleGroup aria-label="Days" selectionMode="multiple" defaultValue={["mon"]}>
 *   <ToggleButton id="mon">Mon</ToggleButton>
 *   <ToggleButton id="tue">Tue</ToggleButton>
 * </ToggleGroup>
 */
export function ToggleGroup<M extends PickMode = "single">({
  size = "md",
  selectionMode,
  value,
  defaultValue,
  onChange,
  className,
  ...props
}: ToggleGroupProps<M>) {
  const look = useMemo(() => ({ size }), [size]);
  const isMultiple = selectionMode === "multiple";
  const change = onChange as ((value: Key | Key[]) => void) | undefined;
  const picked = useRef(defaultValue as Key | null | undefined);
  const selectedKeys = keysOf(value);
  const defaultSelectedKeys = keysOf(defaultValue);
  return (
    <ButtonLookContext value={look}>
      <ToggleButtonGroup
        {...props}
        selectionMode={selectionMode}
        disallowEmptySelection={!isMultiple}
        {...(selectedKeys && { selectedKeys })}
        {...(defaultSelectedKeys && { defaultSelectedKeys })}
        onSelectionChange={(keys) => {
          if (isMultiple) return change?.([...keys]);
          const [key] = keys;
          if (key === undefined || key === (value === undefined ? picked.current : value))
            return;
          picked.current = key;
          change?.(key);
        }}
        className={composeRenderProps(className, (cls) => cx("ct-button-group", cls))}
      />
    </ButtonLookContext>
  );
}
