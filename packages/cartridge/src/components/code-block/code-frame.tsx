import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface CodeFrameProps extends Omit<ComponentProps<"figure">, "title"> {
  title?: ReactNode;
  detail?: ReactNode;
  actions?: ReactNode;
}

export function CodeFrame({
  title,
  detail,
  actions,
  className,
  children,
  ...props
}: CodeFrameProps) {
  return (
    <figure {...props} className={cx("ct-code", className)}>
      {(title || detail) && (
        <figcaption className="ct-code__head">
          <span className="ct-code__title">{title}</span>
          {detail}
          {actions}
        </figcaption>
      )}
      {!title && !detail && actions && <div className="ct-code__floating">{actions}</div>}
      {children}
    </figure>
  );
}
