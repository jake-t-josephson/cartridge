import {
  Tree as RACTree,
  TreeItem as RACTreeItem,
  TreeItemContent as RACTreeItemContent,
  type TreeProps as RACTreeProps,
  type TreeItemProps as RACTreeItemProps,
  Button,
  composeRenderProps,
} from "react-aria-components";
import { Children, isValidElement, type ReactNode, type RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { LongList, type LongListProps } from "../../utils/long-list";
import { Checkbox } from "../checkbox/checkbox";
import { ChevronRight } from "lucide-react";

export interface TreeProps<T extends object>
  extends RACTreeProps<T>, LongListProps, RefAttributes<HTMLDivElement> {}

/**
 * Nested items that open and close. For one level use `GridList`.
 *
 * @example
 * <Tree aria-label="Categories" selectionMode="single" defaultExpandedKeys={["food"]}>
 *   <TreeItem id="food" textValue="Food">
 *     Food
 *     <TreeItem id="coffee" textValue="Coffee">Coffee</TreeItem>
 *   </TreeItem>
 * </Tree>
 */
export function Tree<T extends object>({
  isVirtualized,
  className,
  ...props
}: TreeProps<T>) {
  return (
    <LongList isOn={isVirtualized} rowHeight={37} gap={1}>
      <RACTree
        {...props}
        data-virtualized={isVirtualized || undefined}
        className={composeRenderProps(className, (cls) => cx("ct-tree", cls))}
      />
    </LongList>
  );
}

export interface TreeItemProps extends RACTreeItemProps, RefAttributes<HTMLDivElement> {
  children: ReactNode;
  /** `page` marks the item for the page you're on */
  "aria-current"?: "page";
}

/**
 * One item in a `Tree`. Nest `TreeItem`s inside it. `textValue` is its plain name.
 *
 * @example
 * <Tree aria-label="Categories">
 *   <TreeItem id="food" textValue="Food">Food</TreeItem>
 * </Tree>
 */
export function TreeItem({
  className,
  children,
  "aria-current": current,
  ...props
}: TreeItemProps) {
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
      className={composeRenderProps(className, (cls) => cx("ct-tree__item", cls))}
    >
      <RACTreeItemContent>
        <div className="ct-tree__content" aria-current={current}>
          <Button slot="chevron" className="ct-tree__chevron">
            <ChevronRight size={12} aria-hidden="true" />
          </Button>
          {content}
        </div>
      </RACTreeItemContent>
      {nestedItems}
    </RACTreeItem>
  );
}

export interface TreeItemCheckboxProps {
  /** Always the box that picks the item */
  slot?: "selection";
}

/**
 * The checkbox for a `TreeItem` when the `Tree` allows several selections.
 *
 * @example
 * <Tree aria-label="Categories" selectionMode="multiple">
 *   <TreeItem id="food" textValue="Food"><TreeItemCheckbox /> Food</TreeItem>
 * </Tree>
 */
export function TreeItemCheckbox({ slot = "selection" }: TreeItemCheckboxProps) {
  return <Checkbox slot={slot} />;
}
