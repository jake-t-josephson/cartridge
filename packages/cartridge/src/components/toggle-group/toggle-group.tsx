import {
  ToggleButtonGroup as RACToggleButtonGroup,
  type ToggleButtonGroupProps,
  composeRenderProps,
} from "react-aria-components";

export { type ToggleButtonGroupProps as ToggleGroupProps };

export function ToggleGroup({ className, ...props }: ToggleButtonGroupProps) {
  return (
    <RACToggleButtonGroup
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-toggle-group", cls].filter(Boolean).join(" "),
      )}
    />
  );
}
