import {
  Disclosure as RACDisclosure,
  type DisclosureProps as RACDisclosureProps,
  DisclosurePanel as RACDisclosurePanel,
  type DisclosurePanelProps as RACDisclosurePanelProps,
  DisclosureGroup as RACDisclosureGroup,
  type DisclosureGroupProps as RACDisclosureGroupProps,
  Button,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";
import { ChevronDown } from "lucide-react";

export interface DisclosureProps extends RACDisclosureProps {
  title: ReactNode;
  children: ReactNode;
}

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

export interface DisclosurePanelProps extends RACDisclosurePanelProps {
  children: ReactNode;
}

export function DisclosurePanel({ className, ...props }: DisclosurePanelProps) {
  return (
    <RACDisclosurePanel
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-disclosure__panel", cls),
      )}
    />
  );
}

export interface DisclosureGroupProps extends RACDisclosureGroupProps {
  children: ReactNode;
}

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
