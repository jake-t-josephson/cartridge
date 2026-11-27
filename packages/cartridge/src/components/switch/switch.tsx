import {
  Switch as RACSwitch,
  type SwitchProps as RACSwitchProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";

export interface SwitchProps extends RACSwitchProps {
  children?: ReactNode;
}

export function Switch({ className, children, ...props }: SwitchProps) {
  return (
    <RACSwitch
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-switch", cls].filter(Boolean).join(" "),
      )}
    >
      <span className="ct-switch__track" aria-hidden="true">
        <span className="ct-switch__thumb" />
      </span>
      {children && <span className="ct-switch__label">{children}</span>}
    </RACSwitch>
  );
}
