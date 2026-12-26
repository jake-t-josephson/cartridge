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
import { ChevronDown } from "lucide-react";

export interface DisclosureProps extends Omit<RACDisclosureProps, "children">, RefAttributes<HTMLDivElement> {
  /** Always visible. Pressing it opens the rest. */
  title: ReactNode;
  children: ReactNode;
}

/**
 * A heading that opens to show more. To switch between equal views, use `Tabs`.
 *
 * @example
 * <Disclosure title="Advanced">Extra settings</Disclosure>
 */
export function Disclosure({ title, children, className, ...props }: DisclosureProps) {
  return (
    <RACDisclosure
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-disclosure", cls),
      )}
    >
      <Button slot="trigger" className="ct-disclosure__trigger">
        <ChevronDown className="ct-disclosure__chevron" aria-hidden="true" />
        <span className="ct-disclosure__title">{title}</span>
      </Button>
      <DisclosurePanel className="ct-disclosure__panel">
        {children}
      </DisclosurePanel>
    </RACDisclosure>
  );
}

export interface DisclosureGroupProps extends RACDisclosureGroupProps, RefAttributes<HTMLDivElement> {}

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
      className={composeRenderProps(className, (cls) =>
        cx("ct-disclosure-group", cls),
      )}
    />
  );
}
