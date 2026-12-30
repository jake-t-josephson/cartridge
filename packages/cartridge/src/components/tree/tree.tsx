import {
  Collection,
  Tree as RACTree,
  TreeItem as RACTreeItem,
  TreeItemContent as RACTreeItemContent,
  TreeLoadMoreItem,
  type TreeProps as RACTreeProps,
  type TreeItemProps as RACTreeItemProps,
  Button,
  composeRenderProps,
} from "react-aria-components";
import {
  Children,
  Fragment,
  isValidElement,
  type ReactNode,
  type RefAttributes,
} from "react";
import { cx } from "../../utils/cx";
import {
  LongList,
  MoreSpinner,
  Rows,
  type LoadMoreProps,
  type LongListProps,
} from "../../utils/long-list";
import { useLoadMore } from "../../utils/use-load-more";
import { Checkbox } from "../checkbox/checkbox";
import { ChevronRight, GripVertical } from "lucide-react";

export interface TreeProps<T extends object>
  extends RACTreeProps<T>, LongListProps, LoadMoreProps, RefAttributes<HTMLDivElement> {}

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
 *
 * @example
 * <Tree aria-label="Pages" items={[{ id: "home", pages: [{ id: "car" }] }]}>
 *   {(page) => (
 *     <TreeItem id={page.id} textValue={page.id}>
 *       {page.id}
 *       <Collection items={page.pages}>
 *         {(inner) => <TreeItem id={inner.id} textValue={inner.id}>{inner.id}</TreeItem>}
 *       </Collection>
 *     </TreeItem>
 *   )}
 * </Tree>
 */
export function Tree<T extends object>({
  isVirtualized,
  onLoadMore,
  isPending,
  className,
  items,
  dependencies,
  children,
  ref,
  ...props
}: TreeProps<T>) {
  const loadRef = useLoadMore(ref, { onLoadMore, isPending });
  return (
    <LongList isOn={isVirtualized} rowHeight={37} gap={1}>
      <RACTree
        ref={loadRef}
        {...props}
        data-virtualized={isVirtualized || undefined}
        className={composeRenderProps(className, (cls) => cx("ct-tree", cls))}
      >
        <Rows items={items} dependencies={dependencies}>
          {children}
        </Rows>
        {isPending && (
          <TreeLoadMoreItem isLoading>
            <MoreSpinner />
          </TreeLoadMoreItem>
        )}
      </RACTree>
    </LongList>
  );
}

export interface TreeItemProps extends RACTreeItemProps, RefAttributes<HTMLDivElement> {
  children: ReactNode;
  /** `page` marks the item for the page you're on */
  "aria-current"?: "page";
}

const flat = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flat(child.props.children)
      : [child],
  );
const isNested = (child: ReactNode) =>
  isValidElement(child) && (child.type === TreeItem || child.type === Collection);

/**
 * One item in a `Tree`. Nest `TreeItem`s inside it, or a `Collection` of them from
 * `react-aria-components`. `textValue` is its plain name.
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
  const parts = flat(children);

  return (
    <RACTreeItem
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-tree__item", cls))}
    >
      <RACTreeItemContent>
        {({ allowsDragging }) => (
          <div className="ct-tree__content" aria-current={current}>
            {allowsDragging && (
              <Button slot="drag" className="ct-grid-list__drag">
                <GripVertical size={16} aria-hidden="true" />
              </Button>
            )}
            <Button slot="chevron" className="ct-tree__chevron">
              <ChevronRight size={12} aria-hidden="true" />
            </Button>
            {parts.filter((part) => !isNested(part))}
          </div>
        )}
      </RACTreeItemContent>
      {parts.filter(isNested)}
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
