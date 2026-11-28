import {
  Tree as RACTree,
  TreeItem as RACTreeItem,
  TreeItemContent as RACTreeItemContent,
  type TreeProps as RACTreeProps,
  type TreeItemProps as RACTreeItemProps,
  Button,
  Checkbox,
  composeRenderProps,
} from "react-aria-components";
import { Children, isValidElement, type ReactNode } from "react";

export interface TreeProps<T extends object> extends RACTreeProps<T> {
  children: ReactNode;
}

export function Tree<T extends object>({ className, ...props }: TreeProps<T>) {
  return (
    <RACTree
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-tree", cls].filter(Boolean).join(" "),
      )}
    />
  );
}

export interface TreeItemProps extends RACTreeItemProps {
  children: ReactNode;
}

export function TreeItem({ className, children, ...props }: TreeItemProps) {
  const childArray = Children.toArray(children);
  const nestedItems = childArray.filter(
    (child) => isValidElement(child) && child.type === TreeItem,
  );
  const content = childArray.filter(
    (child) => !(isValidElement(child) && child.type === TreeItem),
  );

  return (
    <RACTreeItem
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-tree__item", cls].filter(Boolean).join(" "),
      )}
    >
      <RACTreeItemContent>
        <div className="ct-tree__content">
          <Button slot="chevron" className="ct-tree__chevron">
            <svg
              viewBox="0 0 10 10"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 1.5L7 5L3 8.5" />
            </svg>
          </Button>
          {content}
        </div>
      </RACTreeItemContent>
      {nestedItems}
    </RACTreeItem>
  );
}

export interface TreeItemCheckboxProps {
  slot?: "selection";
}

export function TreeItemCheckbox({ slot = "selection" }: TreeItemCheckboxProps) {
  return <Checkbox slot={slot} className="ct-tree__checkbox" />;
}
