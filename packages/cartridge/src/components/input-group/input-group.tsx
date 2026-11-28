import type { ReactNode, CSSProperties } from "react";

export interface InputAddonProps {
  children: ReactNode;
  className?: string;
}

export function InputAddon({ children, className }: InputAddonProps) {
  return (
    <div className={["ct-input-addon", className].filter(Boolean).join(" ")} aria-hidden="true">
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
      className={["ct-input-group", className].filter(Boolean).join(" ")}
      style={style}
    >
      {children}
    </div>
  );
}
