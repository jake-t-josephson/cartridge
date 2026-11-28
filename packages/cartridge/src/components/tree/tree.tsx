import {
  TreeView as RACTreeView,
  TreeViewItem as RACTreeViewItem,
  TreeViewItemContent as RACTreeViewItemContent,
  TreeViewItemChevron as RACTreeViewItemChevron,
  type TreeViewProps as RACTreeViewProps,
  type TreeViewItemProps as RACTreeViewItemProps,
  Button,
  Checkbox,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";

export interface TreeProps<T extends object> extends RACTreeViewProps<T> {
  children: ReactNode;
}

export function Tree<T extends object>({ className, ...props }: TreeProps<T>) {
  return (
    <RACTreeView
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-tree", cls].filter(Boolean).join(" "),
      )}
    />
  );
}

export interface TreeItemProps extends RACTreeViewItemProps {
  children: ReactNode;
}

export function TreeItem({ className, children, ...props }: TreeItemProps) {
  return (
    <RACTreeViewItem
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-tree__item", cls].filter(Boolean).join(" "),
      )}
    >
      <RACTreeViewItemContent className="ct-tree__content">
        <RACTreeViewItemChevron className="ct-tree__chevron" />
        {children}
      </RACTreeViewItemContent>
    </RACTreeViewItem>
  );
}

export interface TreeItemCheckboxProps {
  slot?: "selection";
}

export function TreeItemCheckbox({ slot = "selection" }: TreeItemCheckboxProps) {
  return <Checkbox slot={slot} className="ct-tree__checkbox" />;
}
