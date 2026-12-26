import {
  Link as RACLink,
  type LinkProps as RACLinkProps,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface LinkProps extends RACLinkProps, RefAttributes<HTMLAnchorElement> {
  /** Muted, and underlined only when pointed at */
  isQuiet?: boolean;
}

/**
 * Goes to another page. If it does something instead, use `Button`.
 *
 * @example
 * <Link href="/henge/transactions" isQuiet>All transactions</Link>
 */
export function Link({ isQuiet, className, ...props }: LinkProps) {
  return (
    <RACLink
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-link", cls),
      )}
      data-quiet={isQuiet || undefined}
    />
  );
}
