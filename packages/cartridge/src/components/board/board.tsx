import {
  Button,
  Collection,
  DropIndicator,
  GridList,
  GridListItem,
  type GridListItemProps,
  type GridListProps,
  type Key,
  composeRenderProps,
  isTextDropItem,
  useDragAndDrop,
} from "react-aria-components";
import {
  createContext,
  useContext,
  useId,
  useMemo,
  useRef,
  type ComponentProps,
  type ReactNode,
  type RefAttributes,
} from "react";
import { GripVertical } from "lucide-react";
import { hasContent } from "../../utils/has-content";
import { cx } from "../../utils/cx";

const CARD = "application/x-cartridge-card";

/** Where cards were dropped. */
export interface BoardMove {
  cards: string[];
  /** The `id` of the column they are in now */
  column: string;
  /** The card they went above, or `null` for the end of the column */
  before: string | null;
}

const MoveContext = createContext<{ onMove?: (move: BoardMove) => void; card: string }>({
  card: CARD,
});

export interface BoardProps extends ComponentProps<"div"> {
  /** What the board shows, for screen readers */
  "aria-label": string;
  /** Runs when cards are dropped. Without it cards can't be dragged. */
  onMove?: (move: BoardMove) => void;
}

/**
 * Cards in columns, to drag from one step to the next. On a phone the columns slide sideways,
 * one at a time; hold a card to drag it. Give each card another way to change its column too,
 * such as a `Menu`. For one long list use `GridList`.
 *
 * @example
 * <Board aria-label="Tasks" onMove={({ cards, column, before }) => console.log(cards, column, before)}>
 *   <BoardColumn id="todo" title="To do" detail="2">
 *     <BoardCard id="1" href="/tasks/1">Buy shoes</BoardCard>
 *     <BoardCard id="2" href="/tasks/2">Sign up</BoardCard>
 *   </BoardColumn>
 *   <BoardColumn id="done" title="Done" detail="0" />
 * </Board>
 */
export function Board({ onMove, className, ...props }: BoardProps) {
  const card = `${CARD}-${useId().replace(/\W/g, "")}`.toLowerCase();
  const value = useMemo(() => ({ onMove, card }), [onMove, card]);
  return (
    <MoveContext value={value}>
      <div {...props} role="group" className={cx("ct-board", className)} />
    </MoveContext>
  );
}

export interface BoardColumnProps<T extends object>
  extends
    Omit<ComponentProps<"section">, "title" | "children" | "id">,
    Pick<GridListProps<T>, "items" | "children" | "dependencies"> {
  /** What `onMove` gives you as `column` */
  id: string;
  /** Heading of the column */
  title: ReactNode;
  /** Beside the title, such as how many there are */
  detail?: ReactNode;
  /** At the end of the title, such as a button that adds a card here */
  actions?: ReactNode;
}

/**
 * One step in a `Board`, with its `BoardCard`s.
 *
 * @example
 * <Board aria-label="Books">
 *   <BoardColumn id="reading" title="Reading" detail="1" actions={<Button size="sm" variant="ghost">Add</Button>}>
 *     <BoardCard id="dune">Dune</BoardCard>
 *   </BoardColumn>
 * </Board>
 */
export function BoardColumn<T extends object>({
  id,
  title,
  detail,
  actions,
  className,
  items,
  children,
  dependencies,
  ...props
}: BoardColumnProps<T>) {
  const titleId = useId();
  const list = useRef<HTMLDivElement>(null);
  const { onMove, card } = useContext(MoveContext);

  const move = (cards: Iterable<Key>, target?: { key: Key; isAfter: boolean }) => {
    const moved = [...cards].map(String);
    if (!moved.length) return;
    const shown = list.current?.querySelectorAll<HTMLElement>(".ct-board__card") ?? [];
    const others = [...shown]
      .map(({ dataset }) => String(dataset.key))
      .filter((key) => !moved.includes(key));
    const at = target ? others.indexOf(String(target.key)) : -1;
    const before = at < 0 ? null : (others[target!.isAfter ? at + 1 : at] ?? null);
    onMove?.({ cards: moved, column: id, before });
  };
  const readCards = async (dropped: Parameters<typeof isTextDropItem>[0][]) =>
    Promise.all(
      dropped
        .filter(isTextDropItem)
        .filter(({ types }) => types.has(card))
        .map((item) => item.getText(card)),
    );

  const { dragAndDropHooks } = useDragAndDrop({
    isDisabled: !onMove,
    getItems: (keys) =>
      [...keys].map((key) => ({ [card]: String(key), "text/plain": String(key) })),
    acceptedDragTypes: [card],
    getDropOperation: () => "move",
    onReorder: ({ keys, target }) =>
      move(keys, { key: target.key, isAfter: target.dropPosition === "after" }),
    onInsert: async ({ items: dropped, target }) =>
      move(await readCards(dropped), {
        key: target.key,
        isAfter: target.dropPosition === "after",
      }),
    onRootDrop: async ({ items: dropped }) => move(await readCards(dropped)),
    renderDropIndicator: (target) => (
      <DropIndicator target={target} className="ct-board__drop" />
    ),
  });
  return (
    <section
      aria-labelledby={titleId}
      {...props}
      className={cx("ct-board__column", className)}
    >
      <header className="ct-board__header">
        <h3 id={titleId} className="ct-board__title">
          {title}
        </h3>
        {hasContent(detail) && <span className="ct-board__detail">{detail}</span>}
        {actions && <div className="ct-board__actions">{actions}</div>}
      </header>
      <GridList
        aria-labelledby={titleId}
        className="ct-board__cards"
        ref={list}
        dragAndDropHooks={dragAndDropHooks}
        renderEmptyState={() => null}
      >
        <Collection items={items} dependencies={dependencies as unknown[]}>
          {children as ReactNode}
        </Collection>
      </GridList>
    </section>
  );
}

export interface BoardCardProps extends GridListItemProps, RefAttributes<HTMLDivElement> {
  id: string;
  /** Marks the one that is open beside the list, for example in a `SidePanel` */
  isCurrent?: boolean;
}

/**
 * One card in a `BoardColumn`. `href` or `onAction` makes all of it pressable, and buttons
 * inside still work. Pass `textValue` when the content is not plain text.
 *
 * @example
 * <Board aria-label="Tasks">
 *   <BoardColumn id="todo" title="To do">
 *     <BoardCard id="1" textValue="Buy shoes" href="/tasks/1">
 *       <Stack gap="xs">
 *         <Text isStrong>Buy shoes</Text>
 *         <Badge>Friday</Badge>
 *       </Stack>
 *     </BoardCard>
 *   </BoardColumn>
 * </Board>
 */
export function BoardCard({
  isCurrent,
  className,
  children,
  textValue,
  ...props
}: BoardCardProps) {
  return (
    <GridListItem
      data-current={isCurrent || undefined}
      {...props}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      className={composeRenderProps(className, (cls) => cx("ct-board__card", cls))}
    >
      {composeRenderProps(children, (content, { allowsDragging }) => (
        <>
          {allowsDragging && (
            <Button slot="drag" className="ct-board__handle">
              <GripVertical size={14} aria-hidden="true" />
            </Button>
          )}
          {content}
        </>
      ))}
    </GridListItem>
  );
}
