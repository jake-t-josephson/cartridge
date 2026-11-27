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

export interface DisclosureProps extends RACDisclosureProps {
  title: ReactNode;
  children: ReactNode;
}

export function Disclosure({ title, children, className, ...props }: DisclosureProps) {
  return (
    <RACDisclosure
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-disclosure", cls].filter(Boolean).join(" "),
      )}
    >
      <Button slot="trigger" className="ct-disclosure__trigger">
        <svg className="ct-disclosure__chevron" viewBox="0 0 10 6" aria-hidden="true">
          <polyline points="1,1 5,5 9,1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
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
        ["ct-disclosure__panel", cls].filter(Boolean).join(" "),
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
      className={composeRenderProps(className as string | undefined, (cls) =>
        ["ct-disclosure-group", cls].filter(Boolean).join(" "),
      )}
    />
  );
}
