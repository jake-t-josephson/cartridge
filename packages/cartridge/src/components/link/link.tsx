import {
  Link as RACLink,
  type LinkProps as RACLinkProps,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface LinkProps extends RACLinkProps, RefAttributes<HTMLAnchorElement> {
  /** Where it goes */
  href: string;
  /** Muted, and underlined only when pointed at */
  isQuiet?: boolean;
}

/**
 * Goes to another page, as text. To look like a button use `Button href`; to do something
 * use `Button onPress`, with `variant="link"` if it should look like this.
 *
 * @example
 * <Link href="/henge/transactions">All transactions</Link>
 *
 * @example
 * <Link href="/henge/transactions" isQuiet>See all</Link>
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
