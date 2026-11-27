import {
  Table as RACTable,
  type TableProps as RACTableProps,
  TableHeader as RACTableHeader,
  type TableHeaderProps as RACTableHeaderProps,
  Column as RACColumn,
  type ColumnProps as RACColumnProps,
  TableBody as RACTableBody,
  type TableBodyProps as RACTableBodyProps,
  Row as RACRow,
  type RowProps as RACRowProps,
  Cell as RACCell,
  type CellProps as RACCellProps,
  Checkbox,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";

export interface TableProps extends RACTableProps {
  children: ReactNode;
  /** Show row stripes */
  striped?: boolean;
  /** Remove border between rows */
  borderless?: boolean;
}

export function Table({ className, striped, borderless, ...props }: TableProps) {
  return (
    <div className="ct-table-wrap">
      <RACTable
        {...props}
        className={composeRenderProps(className, (cls) =>
          [
            "ct-table",
            striped && "ct-table--striped",
            borderless && "ct-table--borderless",
            cls,
          ]
            .filter(Boolean)
            .join(" "),
        )}
      />
    </div>
  );
}

export interface TableHeaderProps<T extends object> extends RACTableHeaderProps<T> {
  children: ReactNode;
}

export function TableHeader<T extends object>({ className, ...props }: TableHeaderProps<T>) {
  return (
    <RACTableHeader
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-table__head", cls].filter(Boolean).join(" "),
      )}
    />
  );
}

export interface ColumnProps extends RACColumnProps {
  children: ReactNode;
  isNumeric?: boolean;
}

export function Column({ className, isNumeric, children, ...props }: ColumnProps) {
  return (
    <RACColumn
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-table__col", isNumeric && "ct-table__col--num", cls]
          .filter(Boolean)
          .join(" "),
      )}
    >
      {composeRenderProps(children, (ch, { allowsSorting, sortDirection }) => (
        <>
          {ch}
          {allowsSorting && (
            <span
              className="ct-table__sort"
              aria-hidden="true"
              data-direction={sortDirection ?? "none"}
            >
              {sortDirection === "ascending" ? "↑" : sortDirection === "descending" ? "↓" : "↕"}
            </span>
          )}
        </>
      ))}
    </RACColumn>
  );
}

export interface TableBodyProps<T extends object> extends RACTableBodyProps<T> {
  children: ReactNode;
}

export function TableBody<T extends object>(props: TableBodyProps<T>) {
  return <RACTableBody {...props} className="ct-table__body" />;
}

export interface RowProps<T extends object> extends RACRowProps<T> {
  children: ReactNode;
}

export function Row<T extends object>({ className, children, ...props }: RowProps<T>) {
  return (
    <RACRow
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-table__row", cls].filter(Boolean).join(" "),
      )}
    >
      {composeRenderProps(children, (ch, { selectionMode, selectionBehavior, allowsDragging }) => (
        <>
          {allowsDragging && (
            <Cell className="ct-table__cell ct-table__drag-cell">
              <Checkbox slot="drag" aria-label="Drag" />
            </Cell>
          )}
          {selectionMode === "multiple" && selectionBehavior === "toggle" && (
            <Cell className="ct-table__cell ct-table__select-cell">
              <Checkbox slot="selection" />
            </Cell>
          )}
          {ch}
        </>
      ))}
    </RACRow>
  );
}

export interface CellProps extends RACCellProps {
  children?: ReactNode;
  isNumeric?: boolean;
}

export function Cell({ className, isNumeric, ...props }: CellProps) {
  return (
    <RACCell
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-table__cell", isNumeric && "ct-table__cell--num", cls]
          .filter(Boolean)
          .join(" "),
      )}
    />
  );
}
