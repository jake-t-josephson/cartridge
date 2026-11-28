import {
  ToggleButtonGroup as RACToggleButtonGroup,
  type ToggleButtonGroupProps,
  composeRenderProps,
} from "react-aria-components";
import { cx } from "../../utils/cx";

export { type ToggleButtonGroupProps as ToggleGroupProps };

export function ToggleGroup({ className, ...props }: ToggleButtonGroupProps) {
  return (
    <RACToggleButtonGroup
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-toggle-group", cls),
      )}
    />
  );
}
