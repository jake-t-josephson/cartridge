import {
  Link as RACLink,
  type LinkProps as RACLinkProps,
  composeRenderProps,
} from "react-aria-components";
import { cx } from "../../utils/cx";

export interface LinkProps extends RACLinkProps {
  variant?: "default" | "muted" | "nav";
}

export function Link({ variant = "default", className, ...props }: LinkProps) {
  return (
    <RACLink
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-link", cls),
      )}
      data-variant={variant}
    />
  );
}
