import {
  GridList as RACGridList,
  type GridListProps as RACGridListProps,
  type GridListRenderProps,
  type Selection,
  Collection,
  GridListHeader,
  GridListLoadMoreItem,
  GridListItem as RACGridListItem,
  GridListSection as RACGridListSection,
  type GridListSectionProps as RACGridListSectionProps,
  type GridListItemProps as RACGridListItemProps,
  Button,
  composeRenderProps,
} from "react-aria-components";
import {
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type RefAttributes,
} from "react";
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
import { useHold } from "../../utils/use-hold";
import type { Size } from "../../vocabulary";
import { Checkbox } from "../checkbox/checkbox";
import { Check, GripVertical, Image } from "lucide-react";

export interface GridListProps<T extends object>
  extends
    Omit<RACGridListProps<T>, "orientation" | "layout">,
    LongListProps,
    LoadMoreProps,
    RefAttributes<HTMLDivElement> {
  /**
   * `stack` is rows. The rest sit side by side, and each item takes an `image`: `cards` for
   * books and posters, `covers` for square art that says its own name, and `icons` for logos,
   * four across with the name under each.
   */
  layout?: "stack" | "cards" | "covers" | "icons";
  /** A line between rows instead of space. For long lists. */
  isDivided?: boolean;
  /** `sm` makes low rows of one line, to see many at once. With `layout="cards"` it makes small tiles, three across on a phone. */
  size?: Extract<Size, "sm" | "md">;
  /** Pressing a row still opens it. Holding one with a finger, or ticking the box a mouse sees, picks it, and then a press picks more. Show an `ActionBar` with it. */
  allowsHoldToSelect?: boolean;
}

/**
 * A list whose rows can hold buttons and be selected. For plain choices use `ListBox`;
 * for columns use `Table`. When picking a row shows it beside the list, set
 * `selectionMode="single" selectionBehavior="replace"`: the row is tinted, without a tick.
 * For hundreds of rows set `isVirtualized`, and for rows that arrive in parts `onLoadMore`.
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
 * <GridList aria-label="Books" layout="cards">
 *   <GridListItem id="dune" image={null} href="/books/dune">Dune</GridListItem>
 *   <GridListItem id="emma" image={null} href="/books/emma">Emma</GridListItem>
 * </GridList>
 *
 * @example
 * <GridList aria-label="Bills" layout="cards" size="sm">
 *   <GridListItem id="rent" onAction={() => {}}>Rent</GridListItem>
 *   <GridListItem id="water" onAction={() => {}}>Water</GridListItem>
 *   <GridListItem id="phone" onAction={() => {}}>Phone</GridListItem>
 * </GridList>
 *
 * @example
 * <GridList aria-label="Podcasts" layout="covers">
 *   <GridListItem id="daily" textValue="The Daily" image="/covers/daily.jpg" href="/podcasts/daily" />
 *   <GridListItem id="local" image={null} href="/podcasts/local">Local News</GridListItem>
 * </GridList>
 *
 * @example
 * <GridList
 *   aria-label="All transactions"
 *   isDivided
 *   size="sm"
 *   isVirtualized
 *   items={Array.from({ length: 2000 }, (_, i) => ({ id: i, name: `Transaction ${i + 1}` }))}
 *   onLoadMore={() => console.log("Get the next ones")}
 * >
 *   {(row) => <GridListItem textValue={row.name}>{row.name}</GridListItem>}
 * </GridList>
 */
export function GridList<T extends object>({
  layout = "stack",
  isDivided,
  size = "md",
  allowsHoldToSelect,
  isVirtualized,
  onLoadMore,
  isPending,
  className,
  items,
  dependencies,
  children,
  ref,
  ...props
}: GridListProps<T>) {
  const loadRef = useLoadMore(ref, { onLoadMore, isPending });
  const isLong = isVirtualized && layout === "stack";
  const [ownKeys, setOwnKeys] = useState<Selection>(
    props.defaultSelectedKeys === "all"
      ? "all"
      : () => new Set(props.defaultSelectedKeys),
  );
  const state = useRef<GridListRenderProps["state"]>(null);
  const keys = props.selectedKeys ?? ownKeys;
  const select = (next: Selection) => {
    setOwnKeys(next);
    props.onSelectionChange?.(next);
  };
  const hold = useHold(
    allowsHoldToSelect
      ? (name) => {
          const { collection, selectionManager } = state.current!;
          const key = [...collection.getKeys()].find((own) => String(own) === name);
          if (key === undefined || !selectionManager.canSelectItem(key)) return;
          if (keys !== "all") select(new Set([...keys, key]));
        }
      : undefined,
  );
  const isPicking = keys === "all" || [...keys].length > 0;
  const list = (
    <RACGridList
      ref={loadRef}
      data-divided={isDivided || undefined}
      data-virtualized={isLong || undefined}
      data-size={size}
      {...props}
      layout={layout === "stack" ? "stack" : "grid"}
      data-look={layout}
      {...hold}
      {...(allowsHoldToSelect && {
        selectionMode: "multiple",
        selectedKeys: keys,
        onSelectionChange: select,
        "data-hold": isPicking ? "picking" : "ready",
      })}
      className={composeRenderProps(className, (cls, list) => {
        state.current = list.state;
        return cx("ct-grid-list", cls);
      })}
    >
      <Rows items={items} dependencies={dependencies}>
        {children}
      </Rows>
      {isPending && (
        <GridListLoadMoreItem isLoading>
          <MoreSpinner />
        </GridListLoadMoreItem>
      )}
    </RACGridList>
  );
  return (
    <LongList
      isOn={isLong}
      rowHeight={size === "sm" ? 41 : 56}
      headingHeight={34}
      gap={isDivided ? 0 : 4}
      padding={isDivided ? 0 : 8}
    >
      {list}
    </LongList>
  );
}

export interface GridListItemProps
  extends RACGridListItemProps, RefAttributes<HTMLDivElement> {
  /**
   * Address of the picture on top of a card, for `layout="cards"`. `null` keeps its place when
   * there is no picture. It is hidden from screen readers, so write the name as well.
   */
  image?: string | null;
  /** Marks the one that is open beside the list, for example in a `SidePanel` */
  isCurrent?: boolean;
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
  isCurrent,
  className,
  children,
  textValue,
  ...props
}: GridListItemProps) {
  return (
    <RACGridListItem
      data-current={isCurrent || undefined}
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
              <Button slot="drag" className="ct-grid-list__drag">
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

export interface GridListCellProps extends ComponentProps<"div"> {
  /** The same for this place in every row: `sm` fits a short word, `md` a date, `lg` a name. `fit` is as wide as what's in it, for the first of them. */
  width?: Size | "fit";
}

/**
 * Something at the end of a row that lines up with the rows above and below, such as a date.
 * Keep it in rows without a value too: an empty `Badge` in it shows when people point at the
 * row or reach it with the keyboard. Rows on a phone are too narrow for more than one.
 *
 * @example
 * <GridList aria-label="Tasks" isDivided size="sm">
 *   <GridListItem id="1" textValue="Buy shoes">
 *     <Stack orientation="horizontal" align="center">
 *       <Stack isGrowing><Text>Buy shoes</Text></Stack>
 *       <GridListCell width="md"><Badge>Saturday</Badge></GridListCell>
 *     </Stack>
 *   </GridListItem>
 *   <GridListItem id="2" textValue="Stretch">
 *     <Stack orientation="horizontal" align="center">
 *       <Stack isGrowing><Text>Stretch</Text></Stack>
 *       <GridListCell width="md"><Badge isPressable isEmpty>Add a date</Badge></GridListCell>
 *     </Stack>
 *   </GridListItem>
 * </GridList>
 */
export function GridListCell({ width = "md", className, ...props }: GridListCellProps) {
  return (
    <div {...props} className={cx("ct-grid-list__cell", className)} data-width={width} />
  );
}

export interface GridListSectionProps<T extends object>
  extends RACGridListSectionProps<T>, RefAttributes<HTMLDivElement> {
  /** Heading of the group */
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
  dependencies,
  children,
  className,
  ...props
}: GridListSectionProps<T>) {
  return (
    <RACGridListSection {...props} className={cx("ct-grid-list__section", className)}>
      {hasContent(title) && (
        <GridListHeader className="ct-grid-list__header">
          <span>{title}</span>
          {hasContent(detail) && <span className="ct-grid-list__detail">{detail}</span>}
        </GridListHeader>
      )}
      <Collection items={items} dependencies={dependencies}>
        {children}
      </Collection>
    </RACGridListSection>
  );
}
