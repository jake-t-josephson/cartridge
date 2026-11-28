import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface KbdProps {
  children: ReactNode;
  className?: string;
}

export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd className={cx("ct-kbd", className)}>
      {children}
    </kbd>
  );
}
