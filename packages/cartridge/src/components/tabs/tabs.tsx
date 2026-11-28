import {
  Tabs as RACTabs,
  type TabsProps as RACTabsProps,
  TabList as RACTabList,
  type TabListProps as RACTabListProps,
  Tab as RACTab,
  type TabProps as RACTabProps,
  TabPanel as RACTabPanel,
  type TabPanelProps as RACTabPanelProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface TabsProps extends RACTabsProps {
  children: ReactNode;
}

export function Tabs({ className, ...props }: TabsProps) {
  return (
    <RACTabs
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-tabs", cls),
      )}
    />
  );
}

export interface TabListProps<T> extends RACTabListProps<T> {
  children: ReactNode;
}

export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
  return (
    <RACTabList
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-tabs__list", cls),
      )}
    />
  );
}

export interface TabProps extends RACTabProps {
  children: ReactNode;
}

export function Tab({ className, ...props }: TabProps) {
  return (
    <RACTab
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-tabs__tab", cls),
      )}
    />
  );
}

export interface TabPanelProps extends RACTabPanelProps {
  children: ReactNode;
}

export function TabPanel({ className, ...props }: TabPanelProps) {
  return (
    <RACTabPanel
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-tabs__panel", cls),
      )}
    />
  );
}
