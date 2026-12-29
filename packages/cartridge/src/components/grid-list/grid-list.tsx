import {
  GridList as RACGridList,
  type GridListProps as RACGridListProps,
  type Selection,
  Collection,
  GridListHeader,
  GridListItem as RACGridListItem,
  GridListSection as RACGridListSection,
  type GridListSectionProps as RACGridListSectionProps,
  type GridListItemProps as RACGridListItemProps,
  Button,
  composeRenderProps,
} from "react-aria-components";
import { useState, type ReactNode, type RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { useHold } from "../../utils/use-hold";
import type { Size } from "../../vocabulary";
import { Checkbox } from "../checkbox/checkbox";
import { Check, GripVertical, Image } from "lucide-react";

export interface GridListProps<T extends object>
  extends Omit<RACGridListProps<T>, "orientation">, RefAttributes<HTMLDivElement> {
  /** `grid` shows cards side by side, such as book covers. Give each item an `image`. */
  layout?: "stack" | "grid";
  /** For `layout="grid"`. `portrait` is for books and posters. `square` is for covers that say their own name: small, close together, and without a box. `icon` is for app logos: four across, with the name under each. */
  imageShape?: "portrait" | "square" | "icon";
  /** A line between rows instead of space. For long lists. */
  isDivided?: boolean;
  /** `sm` makes low rows of one line, to see many at once. With `layout="grid"` it makes small tiles, three across on a phone. */
  size?: Extract<Size, "sm" | "md">;
  /** Pressing a row still opens it. Holding one with a finger, or ticking the box a mouse sees, picks it, and then a press picks more. Show an `ActionBar` with it. */
  allowsHoldToSelect?: boolean;
}

/**
 * A list whose rows can hold buttons and be selected. For plain choices use `ListBox`;
 * for columns use `Table`. When picking a row shows it beside the list, set
 * `selectionMode="single" selectionBehavior="replace"`: the row is tinted, without a tick.
 *
 * @example
 * <GridList aria-label="Rules" selectionMode="multiple" items={[{ id: "1", name: "Coffee" }, { id: "2", name: "Rent" }]}>
 *   {(rule) => <GridListItem textValue={rule.name}>{rule.name}</GridListItem>}
 * </GridList>
 *
 * @example
 * <GridList aria-label="Transactions" isDivided size="sm">
 *   <GridListSection title="Yesterday" detail="−$82.45">
 *     <GridListItem textValue="Trader Joe's" onAction={() => {}}>Trader Joe's</GridListItem>
 *   </GridListSection>
 * </GridList>
 *
 * @example
 * <GridList aria-label="Transactions" isDivided size="sm" allowsHoldToSelect onSelectionChange={(keys) => console.log(keys)}>
 *   <GridListItem id="1" onAction={() => {}}>Coffee Shop</GridListItem>
 *   <GridListItem id="2" onAction={() => {}}>Book Store</GridListItem>
 * </GridList>
 *
 * @example
 * <GridList aria-label="Books" layout="grid">
 *   <GridListItem id="dune" image={null} href="/books/dune">Dune</GridListItem>
 *   <GridListItem id="emma" image={null} href="/books/emma">Emma</GridListItem>
 * </GridList>
 *
 * @example
 * <GridList aria-label="Bills" layout="grid" size="sm">
 *   <GridListItem id="rent" onAction={() => {}}>Rent</GridListItem>
 *   <GridListItem id="water" onAction={() => {}}>Water</GridListItem>
 *   <GridListItem id="phone" onAction={() => {}}>Phone</GridListItem>
 * </GridList>
 *
 * @example
 * <GridList aria-label="Podcasts" layout="grid" imageShape="square">
 *   <GridListItem id="daily" textValue="The Daily" image="/covers/daily.jpg" href="/podcasts/daily" />
 *   <GridListItem id="local" image={null} href="/podcasts/local">Local News</GridListItem>
 * </GridList>
 */
export function GridList<T extends object>({
  isDivided,
  imageShape = "portrait",
  size = "md",
  allowsHoldToSelect,
  className,
  ...props
}: GridListProps<T>) {
  const [ownKeys, setOwnKeys] = useState<Selection>(
    () => new Set(props.defaultSelectedKeys),
  );
  const keys = props.selectedKeys ?? ownKeys;
  const select = (next: Selection) => {
    setOwnKeys(next);
    props.onSelectionChange?.(next);
  };
  const hold = useHold(
    allowsHoldToSelect
      ? (key) => {
          if (keys !== "all") select(new Set([...keys, key]));
        }
      : undefined,
  );
  const isPicking = keys === "all" || [...keys].length > 0;
  return (
    <RACGridList
      data-divided={isDivided || undefined}
      data-size={size}
      data-image-shape={imageShape}
      {...props}
      {...hold}
      {...(allowsHoldToSelect && {
        selectionMode: "multiple",
        selectedKeys: keys,
        onSelectionChange: select,
        "data-hold": isPicking ? "picking" : "ready",
      })}
      className={composeRenderProps(className, (cls) => cx("ct-grid-list", cls))}
    />
  );
}

export interface GridListItemProps
  extends RACGridListItemProps, RefAttributes<HTMLDivElement> {
  /**
   * Address of the picture on top of a card, for `layout="grid"`. `null` keeps its place when
   * there is no picture. It is hidden from screen readers, so write the name as well.
   */
  image?: string | null;
}

/**
 * One row in a `GridList`. `onAction` or `href` makes the whole row pressable, and buttons
 * inside still work. Pass `textValue` when the content is not plain text.
 *
 * @example
 * <GridList aria-label="Rules">
 *   <GridListItem id="coffee">Coffee</GridListItem>
 * </GridList>
 *
 * @example
 * <GridList aria-label="Bills" isDivided>
 *   <GridListItem id="netflix" textValue="Netflix">
 *     <Stack orientation="horizontal" align="center">
 *       <Stack gap="none" isGrowing>
 *         <Text isStrong>Netflix</Text>
 *         <Text size="sm" isMuted>Every month, day 28</Text>
 *       </Stack>
 *       <Badge tone="success">Paid</Badge>
 *       <Text isStrong isNumeric isSensitive>$22.99</Text>
 *     </Stack>
 *   </GridListItem>
 * </GridList>
 */
export function GridListItem({
  image,
  className,
  children,
  textValue,
  ...props
}: GridListItemProps) {
  return (
    <RACGridListItem
      {...props}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      className={composeRenderProps(className, (cls) => cx("ct-grid-list__item", cls))}
    >
      {composeRenderProps(
        children,
        (ch, { allowsDragging, isSelected, selectionMode, selectionBehavior }) => (
          <>
            {image !== undefined && (
              <span className="ct-grid-list__image" aria-hidden="true">
                {image ? <img src={image} alt="" loading="lazy" /> : <Image />}
              </span>
            )}
            {allowsDragging && (
              <Button slot="drag" className="ct-grid-list__drag" aria-label="Drag">
                <GripVertical size={16} aria-hidden="true" />
              </Button>
            )}
            {selectionMode === "multiple" && selectionBehavior === "toggle" && (
              <Checkbox slot="selection" />
            )}
            {selectionMode === "single" && selectionBehavior === "toggle" && (
              <span className="ct-item-check">
                {isSelected && <Check size={14} aria-hidden="true" />}
              </span>
            )}
            {ch != null && <div className="ct-grid-list__content">{ch}</div>}
          </>
        ),
      )}
    </RACGridListItem>
  );
}

export interface GridListSectionProps<T extends object>
  extends RACGridListSectionProps<T>, RefAttributes<HTMLDivElement> {
  title?: ReactNode;
  /** On the right of the title, such as a total */
  detail?: ReactNode;
}

/**
 * A titled group of rows in a `GridList`, such as one day.
 *
 * @example
 * <GridList aria-label="Accounts">
 *   <GridListSection title="Cash" detail="$8,210.44">
 *     <GridListItem id="checking">Checking</GridListItem>
 *   </GridListSection>
 * </GridList>
 */
export function GridListSection<T extends object>({
  title,
  detail,
  items,
  children,
  className,
  ...props
}: GridListSectionProps<T>) {
  return (
    <RACGridListSection {...props} className={cx("ct-grid-list__section", className)}>
      {title && (
        <GridListHeader className="ct-grid-list__header">
          <span>{title}</span>
          {detail && <span className="ct-grid-list__detail">{detail}</span>}
        </GridListHeader>
      )}
      <Collection items={items}>{children}</Collection>
    </RACGridListSection>
  );
}
