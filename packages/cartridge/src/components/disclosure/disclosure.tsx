import {
  Disclosure as RACDisclosure,
  type DisclosureProps as RACDisclosureProps,
  DisclosurePanel,
  DisclosureGroup as RACDisclosureGroup,
  type DisclosureGroupProps as RACDisclosureGroupProps,
  Button,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { hasContent } from "../../utils/has-content";
import { ChevronDown } from "lucide-react";

export interface DisclosureProps
  extends Omit<RACDisclosureProps, "children">, RefAttributes<HTMLDivElement> {
  /** Always visible. Pressing it opens the rest. */
  title: ReactNode;
  /** On the right of the title, such as a total */
  detail?: ReactNode;
  children: ReactNode;
  /** Turn off when the content should reach the edges, such as a `GridList` */
  isPadded?: boolean;
}

/**
 * A heading that opens to show more. To switch between equal views, use `Tabs`.
 *
 * @example
 * <Disclosure title="Housing" detail="$1,150">Rent and repairs</Disclosure>
 */
export function Disclosure({
  title,
  detail,
  children,
  isPadded = true,
  className,
  ...props
}: DisclosureProps) {
  return (
    <RACDisclosure
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-disclosure", cls))}
    >
      <Button slot="trigger" className="ct-disclosure__trigger">
        <ChevronDown className="ct-disclosure__chevron" aria-hidden="true" />
        <span className="ct-disclosure__title">{title}</span>
        {hasContent(detail) && <span className="ct-disclosure__detail">{detail}</span>}
      </Button>
      <DisclosurePanel
        className="ct-disclosure__panel"
        data-padded={isPadded || undefined}
      >
        {children}
      </DisclosurePanel>
    </RACDisclosure>
  );
}

export interface DisclosureGroupProps
  extends RACDisclosureGroupProps, RefAttributes<HTMLDivElement> {}

/**
 * Several `Disclosure`s where opening one closes the others.
 *
 * @example
 * <DisclosureGroup allowsMultipleExpanded>
 *   <Disclosure id="a" title="Income">Pay</Disclosure>
 *   <Disclosure id="b" title="Spending">Bills</Disclosure>
 * </DisclosureGroup>
 */
export function DisclosureGroup({ className, ...props }: DisclosureGroupProps) {
  return (
    <RACDisclosureGroup
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-disclosure-group", cls))}
    />
  );
}
