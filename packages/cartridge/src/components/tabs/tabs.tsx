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
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface TabsProps extends RACTabsProps, RefAttributes<HTMLDivElement> {}

/**
 * Switches between views in the same place. For separate pages use `NavigationMenu`;
 * for filtering one view use `ToggleGroup`.
 *
 * @example
 * <Tabs defaultSelectedKey="spending">
 *   <TabList aria-label="Report">
 *     <Tab id="spending">Spending</Tab>
 *     <Tab id="income">Income</Tab>
 *   </TabList>
 *   <TabPanel id="spending">Spending chart</TabPanel>
 *   <TabPanel id="income">Income chart</TabPanel>
 * </Tabs>
 */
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

export interface TabListProps<T extends object> extends RACTabListProps<T>, RefAttributes<HTMLDivElement> {}

/**
 * The row of `Tab`s. Needs an `aria-label`.
 *
 * @example
 * <Tabs defaultSelectedKey="all">
 *   <TabList aria-label="Accounts">
 *     <Tab id="all">All</Tab>
 *   </TabList>
 *   <TabPanel id="all">Every account</TabPanel>
 * </Tabs>
 */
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

export interface TabProps extends RACTabProps, RefAttributes<HTMLDivElement> {}

/**
 * One tab. Its `id` matches a `TabPanel`.
 *
 * @example
 * <Tabs defaultSelectedKey="open">
 *   <TabList aria-label="Bills">
 *     <Tab id="open">Open</Tab>
 *   </TabList>
 *   <TabPanel id="open">Open bills</TabPanel>
 * </Tabs>
 */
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

export interface TabPanelProps extends RACTabPanelProps, RefAttributes<HTMLDivElement> {}

/**
 * What a `Tab` shows. Its `id` matches the tab.
 *
 * @example
 * <Tabs defaultSelectedKey="paid">
 *   <TabList aria-label="Bills">
 *     <Tab id="paid">Paid</Tab>
 *   </TabList>
 *   <TabPanel id="paid">Paid bills</TabPanel>
 * </Tabs>
 */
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
