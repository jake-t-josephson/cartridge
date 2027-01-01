import {
  Button,
  Cell as RACCell,
  type CellProps as RACCellProps,
  Collection,
  Column as RACColumn,
  type ColumnProps as RACColumnProps,
  ColumnResizer,
  ResizableTableContainer,
  type ResizableTableContainerProps,
  Row as RACRow,
  type RowProps as RACRowProps,
  Table as RACTable,
  TableBody as RACTableBody,
  type TableBodyProps as RACTableBodyProps,
  TableColumnResizeStateContext,
  TableFooter as RACTableFooter,
  type TableFooterProps as RACTableFooterProps,
  TableHeader as RACTableHeader,
  TableLayout,
  TableLoadMoreItem,
  TableStateContext,
  Virtualizer,
  type TableHeaderProps as RACTableHeaderProps,
  type TableProps as RACTableProps,
  composeRenderProps,
  useTableOptions,
} from "react-aria-components";
import {
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
  type RefAttributes,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronRight,
  GripVertical,
} from "lucide-react";
import { cx } from "../../utils/cx";
import {
  MoreSpinner,
  Rows,
  type LoadMoreProps,
  type LongListProps,
} from "../../utils/long-list";
import { useIsPhone } from "../../utils/use-is-phone";
import { useLoadMore } from "../../utils/use-load-more";
import type { Size } from "../../vocabulary";
import { Checkbox } from "../checkbox";

interface TableColumn {
  props?: {
    isSecondary?: boolean;
    isPinned?: boolean;
    isRowHeader?: boolean;
    className?: unknown;
  };
}

const InFooterContext = createContext(false);

const isSecondaryColumn = (column?: TableColumn) => column?.props?.isSecondary === true;

/** What a phone needs to put the secondary columns under the row's name. */
function phoneLayout(columns: readonly TableColumn[]) {
  const secondary = columns.filter(isSecondaryColumn).length;
  if (!secondary) return null;
  const shown = columns.filter((column) => !isSecondaryColumn(column));
  const name = shown.findIndex((column) => column.props?.isRowHeader) + 1;
  return {
    "--ct-table-tracks": shown
      .map((_, index) => (index + 1 === name ? "minmax(0, 1fr)" : "auto"))
      .join(" "),
    "--ct-table-name": name,
    "--ct-table-lines": secondary + 1,
  } as CSSProperties;
}

export interface TableProps
  extends RACTableProps, LongListProps, RefAttributes<HTMLTableElement> {
  /** Tint every other row */
  isStriped?: boolean;
  /** Drop the lines between rows */
  isBorderless?: boolean;
  /** `sm` makes low rows, to see many at once. On a phone they reach the edges. */
  size?: Extract<Size, "sm" | "md">;
  /** The rows scroll when they are taller than this, while the headings and a `TableFooter` stay in view */
  maxHeight?: string | number;
  /** Lets people drag the line between two headings to change how wide a column is. Not on a phone. Start one with `defaultWidth` on its `Column`. */
  allowsResizing?: boolean;
  /** With `allowsResizing`, runs after a column got another width, with the width of each by its `id`. To keep them, give them back as `defaultWidth`. */
  onResizeEnd?: ResizableTableContainerProps["onResizeEnd"];
}

/**
 * Rows of data with the same columns. Needs an `aria-label` and one `isRowHeader` column.
 * `selectionMode="multiple"` adds the checkboxes for you. For a simple list use `GridList`.
 * For hundreds of rows set `isVirtualized`: every row is then one line, and columns are equally
 * wide unless a `Column` has a `width`. With four columns or more, mark one or two that matter less
 * with `isSecondary`, so the rest fit on a phone. Their headings are gone there, so offer another way to sort by them. For rows that open to show more, name the `treeColumn` and nest a `Row` after a row's cells.
 * Totals go in a `TableFooter`. More in `guides/tables.md`.
 *
 * @example
 * <Table aria-label="Transactions" selectionMode="multiple">
 *   <TableHeader>
 *     <Column isRowHeader>Merchant</Column>
 *     <Column isNumeric>Amount</Column>
 *   </TableHeader>
 *   <TableBody items={[{ id: "1", merchant: "Coffee Bar", amount: "$4.50" }]}>
 *     {(row) => <Row><Cell>{row.merchant}</Cell><Cell isNumeric>{row.amount}</Cell></Row>}
 *   </TableBody>
 * </Table>
 *
 * @example
 * <Table aria-label="Budgets" size="sm" treeColumn="name" defaultExpandedKeys={["food"]}>
 *   <TableHeader>
 *     <Column id="name" isRowHeader>Category</Column>
 *     <Column isNumeric>Spent</Column>
 *   </TableHeader>
 *   <TableBody>
 *     <Row id="food" textValue="Food">
 *       <Cell>Food</Cell><Cell isNumeric>$480</Cell>
 *       <Row id="coffee" textValue="Coffee"><Cell>Coffee</Cell><Cell isNumeric>$35</Cell></Row>
 *     </Row>
 *   </TableBody>
 * </Table>
 *
 * @example
 * <Table aria-label="All transactions" size="sm" isVirtualized>
 *   <TableHeader>
 *     <Column isRowHeader>Merchant</Column>
 *     <Column isNumeric width={120}>Amount</Column>
 *   </TableHeader>
 *   <TableBody items={Array.from({ length: 2000 }, (_, i) => ({ id: i, amount: `$${i}.00` }))}>
 *     {(row) => <Row><Cell>Coffee Bar</Cell><Cell isNumeric>{row.amount}</Cell></Row>}
 *   </TableBody>
 * </Table>
 */
export function Table({
  className,
  isStriped,
  isBorderless,
  size = "md",
  isVirtualized,
  maxHeight,
  allowsResizing,
  onResizeEnd,
  style,
  ...props
}: TableProps) {
  const isPhone = useIsPhone();
  const layoutOf = (columns: readonly TableColumn[]) =>
    isVirtualized ? null : phoneLayout(columns);
  const table = (
    <RACTable
      {...props}
      className={composeRenderProps(className, (cls, { state }) =>
        cx(
          "ct-table",
          layoutOf(state.collection.columns) && "ct-table--tucked",
          state.collection.columns.some((c: TableColumn) => c.props?.isPinned) &&
            "ct-table--pinned",
          cls,
        ),
      )}
      style={composeRenderProps(style, (own, { state }) => ({
        ...layoutOf(state.collection.columns),
        ...own,
      }))}
      data-tree={props.treeColumn !== undefined || undefined}
      data-striped={isStriped || undefined}
      data-borderless={isBorderless || undefined}
      data-virtualized={isVirtualized || undefined}
    />
  );
  const wrap = {
    className: "ct-table-wrap",
    "data-size": size,
    "data-scrolls": maxHeight === undefined ? undefined : "",
    style: { maxHeight },
  };
  const content = (
    <>
      {isVirtualized ? (
        <Virtualizer
          layout={TableLayout}
          layoutOptions={{
            rowHeight: size === "sm" ? 41 : 48,
            headingHeight: size === "sm" ? 34 : 44,
          }}
        >
          {table}
        </Virtualizer>
      ) : (
        table
      )}
    </>
  );
  return allowsResizing && !isPhone ? (
    <ResizableTableContainer {...wrap} data-resizable="" onResizeEnd={onResizeEnd}>
      {content}
    </ResizableTableContainer>
  ) : (
    <div {...wrap}>{content}</div>
  );
}

/** Whether rows start with a drag handle or a checkbox. The header needs matching columns. */
function useControlColumns() {
  const { selectionMode, selectionBehavior, allowsDragging } = useTableOptions();
  return {
    allowsDragging,
    allowsSelecting: selectionMode === "multiple" && selectionBehavior === "toggle",
  };
}

export interface TableHeaderProps<T extends object>
  extends RACTableHeaderProps<T>, RefAttributes<HTMLTableSectionElement> {}

/**
 * The `Column`s of a `Table`.
 *
 * @example
 * <Table aria-label="Accounts">
 *   <TableHeader><Column isRowHeader>Account</Column></TableHeader>
 *   <TableBody><Row><Cell>Checking</Cell></Row></TableBody>
 * </Table>
 */
export function TableHeader<T extends object>({
  className,
  columns,
  children,
  ...props
}: TableHeaderProps<T>) {
  const { allowsDragging, allowsSelecting } = useControlColumns();
  return (
    <RACTableHeader
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-table__head", cls))}
    >
      {allowsDragging && (
        <RACColumn width={40} className="ct-table__col ct-table__control" />
      )}
      {allowsSelecting && (
        <RACColumn width={48} className="ct-table__col ct-table__control">
          <Checkbox slot="selection" />
        </RACColumn>
      )}
      <Collection items={columns}>{children}</Collection>
    </RACTableHeader>
  );
}

export interface ColumnProps extends RACColumnProps, RefAttributes<HTMLTableCellElement> {
  /** Right-aligned with even digits. Set it on the cells too. */
  isNumeric?: boolean;
  /** Matters less than the others. On a phone its values stand small under the row's name, without the heading, so they have to make sense alone. The cells follow by themselves. Not with `isVirtualized`. */
  isSecondary?: boolean;
  /** With `isRowHeader`, stays in view while the other columns scroll sideways under it. For a table that is wider than the screen. */
  isPinned?: boolean;
}

function Resizer() {
  return (
    useContext(TableColumnResizeStateContext) && (
      <ColumnResizer className="ct-table__resizer" />
    )
  );
}

/**
 * One column heading. Mark the column that names the row with `isRowHeader`.
 * `allowsSorting` shows an arrow; you sort the rows, using `onSortChange` on the `Table`.
 *
 * @example
 * <Table aria-label="Accounts" onSortChange={(sort) => console.log(sort.column, sort.direction)}>
 *   <TableHeader><Column id="name" isRowHeader allowsSorting>Account</Column></TableHeader>
 *   <TableBody><Row><Cell>Checking</Cell></Row></TableBody>
 * </Table>
 *
 * @example
 * <Table aria-label="Orders">
 *   <TableHeader>
 *     <Column isRowHeader>Customer</Column>
 *     <Column isSecondary>Date</Column>
 *     <Column>Status</Column>
 *     <Column isNumeric>Total</Column>
 *   </TableHeader>
 *   <TableBody>
 *     <Row><Cell>Sam Reed</Cell><Cell>Jan 8</Cell><Cell>Paid</Cell><Cell isNumeric>$42.00</Cell></Row>
 *   </TableBody>
 * </Table>
 */
export function Column({
  className,
  isNumeric,
  isSecondary,
  isPinned,
  children,
  ...props
}: ColumnProps) {
  return (
    <RACColumn
      {...props}
      {...{ isSecondary, isPinned }}
      className={composeRenderProps(className, (cls) =>
        cx(
          "ct-table__col",
          isNumeric && "ct-table__col--num",
          isSecondary && "ct-table__col--secondary",
          isPinned && "ct-table__col--pinned",
          cls,
        ),
      )}
    >
      {composeRenderProps(children, (content, { allowsSorting, sortDirection }) => (
        <>
          {content}
          {allowsSorting && (
            <span className="ct-table__sort" aria-hidden="true">
              {sortDirection === "ascending" ? (
                <ArrowUp size={12} />
              ) : sortDirection === "descending" ? (
                <ArrowDown size={12} />
              ) : (
                <ArrowUpDown size={12} />
              )}
            </span>
          )}
          <Resizer />
        </>
      ))}
    </RACColumn>
  );
}

export interface TableBodyProps<T extends object>
  extends RACTableBodyProps<T>, LoadMoreProps, RefAttributes<HTMLTableSectionElement> {}

/**
 * The `Row`s of a `Table`. Pass `renderEmptyState` for when there are none.
 *
 * @example
 * <Table aria-label="Accounts">
 *   <TableHeader><Column isRowHeader>Account</Column></TableHeader>
 *   <TableBody renderEmptyState={() => "No accounts yet"}>{[]}</TableBody>
 * </Table>
 */
export function TableBody<T extends object>({
  className,
  items,
  dependencies,
  children,
  onLoadMore,
  isPending,
  ref,
  ...props
}: TableBodyProps<T>) {
  const loadRef = useLoadMore(ref, { onLoadMore, isPending });
  return (
    <RACTableBody
      ref={loadRef}
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-table__body", cls))}
    >
      <Rows items={items} dependencies={dependencies}>
        {children}
      </Rows>
      {isPending && (
        <TableLoadMoreItem isLoading>
          <MoreSpinner />
        </TableLoadMoreItem>
      )}
    </RACTableBody>
  );
}

export interface TableFooterProps<T extends object>
  extends RACTableFooterProps<T>, RefAttributes<HTMLTableSectionElement> {}

/**
 * Totals under the rows of a `Table`, after its `TableBody`: a `Row` with a `Cell` for every
 * `Column`. It stays last when the rows are sorted, and can't be picked. With
 * `isVirtualized` it comes after the last row, out of view until people get there.
 *
 * @example
 * <Table aria-label="Accounts" maxHeight={320}>
 *   <TableHeader><Column isRowHeader>Account</Column><Column isNumeric>Balance</Column></TableHeader>
 *   <TableBody>
 *     <Row><Cell>Checking</Cell><Cell isNumeric>$2,140</Cell></Row>
 *     <Row><Cell>Savings</Cell><Cell isNumeric>$8,000</Cell></Row>
 *   </TableBody>
 *   <TableFooter>
 *     <Row><Cell>Total</Cell><Cell isNumeric>$10,140</Cell></Row>
 *   </TableFooter>
 * </Table>
 */
export function TableFooter<T extends object>({
  className,
  items,
  dependencies,
  children,
  ...props
}: TableFooterProps<T>) {
  return (
    <RACTableFooter {...props} className={cx("ct-table__foot", className)}>
      <InFooterContext value={true}>
        <Rows items={items} dependencies={dependencies}>
          {children}
        </Rows>
      </InFooterContext>
    </RACTableFooter>
  );
}

export interface RowProps<T extends object>
  extends RACRowProps<T>, RefAttributes<HTMLTableRowElement> {
  /** Marks the one that is open beside the list, for example in a `SidePanel` */
  isCurrent?: boolean;
}

/**
 * One row, with one `Cell` per `Column`. `id` is what selection gives you back.
 *
 * @example
 * <Table aria-label="Accounts" onRowAction={(id) => console.log(id)}>
 *   <TableHeader><Column isRowHeader>Account</Column></TableHeader>
 *   <TableBody><Row id="checking"><Cell>Checking</Cell></Row></TableBody>
 * </Table>
 */
export function Row<T extends object>({
  className,
  columns,
  children,
  isCurrent,
  ...props
}: RowProps<T>) {
  const { allowsDragging, allowsSelecting } = useControlColumns();
  const isInFooter = useContext(InFooterContext);
  return (
    <RACRow
      data-current={isCurrent || undefined}
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-table__row", cls))}
    >
      {allowsDragging && (
        <RACCell className="ct-table__cell ct-table__control">
          {!isInFooter && (
            <Button slot="drag" className="ct-grid-list__drag">
              <GripVertical size={16} aria-hidden="true" />
            </Button>
          )}
        </RACCell>
      )}
      {allowsSelecting && (
        <RACCell className="ct-table__cell ct-table__control">
          {!isInFooter && <Checkbox slot="selection" />}
        </RACCell>
      )}
      <Collection items={columns}>{children}</Collection>
    </RACRow>
  );
}

function CellContent({
  columnIndex,
  children,
}: {
  columnIndex?: number | null;
  children: ReactNode;
}) {
  const columns = useContext(TableStateContext)?.collection.columns;
  return columnIndex != null && isSecondaryColumn(columns?.[columnIndex]) ? (
    <div className="ct-table__secondary">{children}</div>
  ) : (
    children
  );
}

export interface CellProps extends RACCellProps, RefAttributes<HTMLTableCellElement> {
  /** Right-aligned with even digits. Set it on the column too. */
  isNumeric?: boolean;
}

/**
 * One value in a `Row`.
 *
 * @example
 * <Table aria-label="Accounts">
 *   <TableHeader><Column isRowHeader>Account</Column><Column isNumeric>Balance</Column></TableHeader>
 *   <TableBody><Row><Cell>Checking</Cell><Cell isNumeric>$2,140.00</Cell></Row></TableBody>
 * </Table>
 */
export function Cell({ className, isNumeric, children, ...props }: CellProps) {
  return (
    <RACCell
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-table__cell", isNumeric && "ct-table__cell--num", cls),
      )}
    >
      {composeRenderProps(children, (content, { isTreeColumn, columnIndex }) =>
        isTreeColumn ? (
          <div className="ct-table__tree">
            <Button slot="chevron" className="ct-table__chevron">
              <ChevronRight size={16} aria-hidden="true" />
            </Button>
            {content}
          </div>
        ) : (
          <CellContent columnIndex={columnIndex}>{content}</CellContent>
        ),
      )}
    </RACCell>
  );
}
