import {
  Collection,
  Header,
  ListBox as RACListBox,
  ListBoxLoadMoreItem,
  ListBoxItem as RACListBoxItem,
  type ListBoxItemProps as RACListBoxItemProps,
  type ListBoxProps as RACListBoxProps,
  ListBoxSection as RACListBoxSection,
  type ListBoxSectionProps as RACListBoxSectionProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { Check } from "lucide-react";
import { hasContent } from "../../utils/has-content";
import { cx } from "../../utils/cx";
import {
  LongList,
  MoreSpinner,
  Rows,
  type LoadMoreProps,
  type LongListProps,
} from "../../utils/long-list";
import { useLoadMore } from "../../utils/use-load-more";

export interface ListBoxProps<T extends object>
  extends
    Omit<RACListBoxProps<T>, "layout" | "orientation">,
    LongListProps,
    LoadMoreProps,
    RefAttributes<HTMLDivElement> {}

/**
 * Options that stay visible, to pick one or several. When space is tight use `Select`;
 * for rows with buttons inside use `GridList`.
 *
 * @example
 * <ListBox aria-label="Accounts" selectionMode="single" defaultSelectedKeys={["checking"]}>
 *   <ListBoxItem id="checking">Checking</ListBoxItem>
 *   <ListBoxItem id="savings">Savings</ListBoxItem>
 * </ListBox>
 */
export function ListBox<T extends object>({
  isVirtualized,
  onLoadMore,
  isPending,
  className,
  items,
  dependencies,
  children,
  ref,
  ...props
}: ListBoxProps<T>) {
  const loadRef = useLoadMore(ref, { onLoadMore, isPending });
  return (
    <LongList isOn={isVirtualized} rowHeight={32} headingHeight={28}>
      <RACListBox
        ref={loadRef}
        {...props}
        data-virtualized={isVirtualized || undefined}
        className={composeRenderProps(className, (cls) => cx("ct-listbox", cls))}
      >
        <Rows items={items} dependencies={dependencies}>
          {children}
        </Rows>
        {isPending && (
          <ListBoxLoadMoreItem isLoading>
            <MoreSpinner />
          </ListBoxLoadMoreItem>
        )}
      </RACListBox>
    </LongList>
  );
}

export interface ListBoxItemProps
  extends RACListBoxItemProps, RefAttributes<HTMLDivElement> {
  /** Sits indented under the item above it, such as a subcategory. With a search box, give it a `textValue` that names both, such as "Home / Mortgage". */
  isNested?: boolean;
}

/**
 * One option in a `ListBox`, `Select` or `ComboBox`. `id` is the value you get back.
 * Set `textValue` when the children are not plain text.
 *
 * @example
 * <Select label="Month">
 *   <ListBoxItem id="2026-12">December</ListBoxItem>
 * </Select>
 *
 * @example
 * <Select label="Category" searchLabel="Search categories">
 *   <ListBoxItem id="home">Home</ListBoxItem>
 *   <ListBoxItem id="mortgage" textValue="Home / Mortgage" isNested>Mortgage</ListBoxItem>
 * </Select>
 */
export function ListBoxItem({
  className,
  isNested = false,
  children,
  textValue,
  ...props
}: ListBoxItemProps) {
  return (
    <RACListBoxItem
      {...props}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      className={composeRenderProps(className, (cls) => cx("ct-listbox__item", cls))}
      data-nested={isNested || undefined}
    >
      {composeRenderProps(children, (content, { isSelected }) => (
        <>
          <span className="ct-listbox__item-label">{content}</span>
          <span className="ct-item-check">
            {isSelected && <Check size={14} aria-hidden="true" />}
          </span>
        </>
      ))}
    </RACListBoxItem>
  );
}

export interface ListBoxSectionProps<T extends object>
  extends RACListBoxSectionProps<T>, RefAttributes<HTMLElement> {
  /** Heading of the group */
  title?: ReactNode;
}

/**
 * A titled group of `ListBoxItem`s, in a `ListBox`, `Select` or `ComboBox`.
 *
 * @example
 * <ListBox aria-label="Accounts">
 *   <ListBoxSection title="Cash">
 *     <ListBoxItem id="checking">Checking</ListBoxItem>
 *   </ListBoxSection>
 * </ListBox>
 */
export function ListBoxSection<T extends object>({
  title,
  children,
  items,
  dependencies,
  className,
  ...props
}: ListBoxSectionProps<T>) {
  return (
    <RACListBoxSection {...props} className={cx("ct-listbox__section", className)}>
      {hasContent(title) && (
        <Header className="ct-listbox__section-label">{title}</Header>
      )}
      <Collection items={items} dependencies={dependencies}>
        {children}
      </Collection>
    </RACListBoxSection>
  );
}
