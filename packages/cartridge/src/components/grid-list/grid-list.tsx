import {
  GridList as RACGridList,
  type GridListProps as RACGridListProps,
  GridListItem as RACGridListItem,
  type GridListItemProps as RACGridListItemProps,
  Button,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";

export interface GridListProps<T extends object> extends RACGridListProps<T> {
  children: ReactNode;
}

export function GridList<T extends object>({ className, ...props }: GridListProps<T>) {
  return (
    <RACGridList
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-grid-list", cls].filter(Boolean).join(" "),
      )}
    />
  );
}

export interface GridListItemProps extends RACGridListItemProps {
  children: ReactNode;
}

export function GridListItem({ className, children, ...props }: GridListItemProps) {
  return (
    <RACGridListItem
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-grid-list__item", cls].filter(Boolean).join(" "),
      )}
    >
      {composeRenderProps(children, (ch, { allowsDragging, selectionMode }) => (
        <>
          {allowsDragging && (
            <Button slot="drag" className="ct-grid-list__drag">⠿</Button>
          )}
          {selectionMode !== "none" && (
            <span className="ct-grid-list__checkbox" aria-hidden="true" />
          )}
          <span className="ct-grid-list__content">{ch}</span>
        </>
      ))}
    </RACGridListItem>
  );
}
