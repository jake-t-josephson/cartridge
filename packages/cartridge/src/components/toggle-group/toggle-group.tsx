import {
  ToggleButtonGroup,
  type Key,
  type ToggleButtonGroupProps,
  composeRenderProps,
} from "react-aria-components";
import { useMemo, type RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { ButtonLookContext } from "../button/button";

interface GroupProps
  extends
    Omit<
      ToggleButtonGroupProps,
      | "selectionMode"
      | "disallowEmptySelection"
      | "selectedKeys"
      | "defaultSelectedKeys"
      | "onSelectionChange"
    >,
    RefAttributes<HTMLDivElement> {
  /** For every button inside */
  size?: Size;
}

interface OneProps {
  /**
   * `multiple` lets several stay chosen
   * @default "single"
   */
  selectionMode?: "single";
  /** The `id` of the chosen button. One is always chosen. */
  value?: Key;
  defaultValue?: Key;
  onChange?: (value: Key) => void;
}

interface SeveralProps {
  selectionMode: "multiple";
  selectedKeys?: Iterable<Key>;
  defaultSelectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
}

export type ToggleGroupProps = GroupProps & (OneProps | SeveralProps);

function selectionOf(props: OneProps | SeveralProps) {
  if (props.selectionMode === "multiple") return props;
  const { value, defaultValue, onChange, selectionMode: _, ...rest } = props;
  return {
    ...rest,
    selectionMode: "single" as const,
    disallowEmptySelection: true,
    ...(value !== undefined && { selectedKeys: [value] }),
    ...(defaultValue !== undefined && { defaultSelectedKeys: [defaultValue] }),
    onSelectionChange: (keys: Set<Key>) => {
      for (const key of keys) onChange?.(key);
    },
  };
}

/**
 * A row of `ToggleButton`s where one stays chosen. Read it with `value` and `onChange`, like a
 * `Select`. With `selectionMode="multiple"` any number stay chosen, and it takes
 * `selectedKeys` and `onSelectionChange`, like a list. For separate actions use
 * `ButtonGroup`. To switch pages of content use `Tabs`.
 *
 * @example
 * <ToggleGroup aria-label="Period" defaultValue="month" onChange={(id) => console.log(id)}>
 *   <ToggleButton id="month">Month</ToggleButton>
 *   <ToggleButton id="year">Year</ToggleButton>
 * </ToggleGroup>
 *
 * @example
 * <ToggleGroup aria-label="Days" selectionMode="multiple" defaultSelectedKeys={["mon"]}>
 *   <ToggleButton id="mon">Mon</ToggleButton>
 *   <ToggleButton id="tue">Tue</ToggleButton>
 * </ToggleGroup>
 */
export function ToggleGroup({ size = "md", className, ...props }: ToggleGroupProps) {
  const look = useMemo(() => ({ size }), [size]);
  return (
    <ButtonLookContext value={look}>
      <ToggleButtonGroup
        {...selectionOf(props)}
        className={composeRenderProps(className, (cls) => cx("ct-button-group", cls))}
      />
    </ButtonLookContext>
  );
}
