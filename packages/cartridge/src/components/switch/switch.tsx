import {
  Switch as RACSwitch,
  type SwitchProps as RACSwitchProps,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface SwitchProps extends RACSwitchProps, RefAttributes<HTMLLabelElement> {}

/**
 * Turns a setting on or off at once. In a form that gets saved, use `Checkbox`,
 * or a `Switch` when the form is `FieldRows`.
 *
 * @example
 * <Switch defaultSelected onChange={(isSelected) => console.log(isSelected)}>Dark mode</Switch>
 */
export function Switch({ className, children, ...props }: SwitchProps) {
  return (
    <RACSwitch
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-switch", cls))}
    >
      {composeRenderProps(children, (content) => (
        <>
          <span className="ct-switch__track" aria-hidden="true">
            <span className="ct-switch__thumb" />
          </span>
          {content && <span className="ct-switch__label">{content}</span>}
        </>
      ))}
    </RACSwitch>
  );
}
