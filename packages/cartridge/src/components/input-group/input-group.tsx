import type { ReactNode, CSSProperties } from "react";
import { cx } from "../../utils/cx";

export interface InputAddonProps {
  children: ReactNode;
  className?: string;
  /** Set true only for purely decorative addons (icons). Text addons like "USD" must remain visible to assistive tech. */
  "aria-hidden"?: true;
}

export function InputAddon({ children, className, "aria-hidden": ariaHidden }: InputAddonProps) {
  return (
    <div
      className={cx("ct-input-addon", className)}
      aria-hidden={ariaHidden}
    >
      {children}
    </div>
  );
}

export interface InputGroupProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function InputGroup({ children, className, style }: InputGroupProps) {
  return (
    <div
      className={cx("ct-input-group", className)}
      style={style}
    >
      {children}
    </div>
  );
}
