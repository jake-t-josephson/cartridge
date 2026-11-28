import {
  Switch as RACSwitch,
  type SwitchProps as RACSwitchProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface SwitchProps extends RACSwitchProps {
  children?: ReactNode;
}

export function Switch({ className, children, ...props }: SwitchProps) {
  return (
    <RACSwitch
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-switch", cls),
      )}
    >
      <span className="ct-switch__track" aria-hidden="true">
        <span className="ct-switch__thumb" />
      </span>
      {children && <span className="ct-switch__label">{children}</span>}
    </RACSwitch>
  );
}
