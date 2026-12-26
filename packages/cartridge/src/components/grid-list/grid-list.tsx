import {
  GridList as RACGridList,
  type GridListProps as RACGridListProps,
  GridListItem as RACGridListItem,
  type GridListItemProps as RACGridListItemProps,
  Button,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { Checkbox } from "../checkbox/checkbox";
import { Check, GripVertical } from "lucide-react";

export interface GridListProps<T extends object> extends Omit<RACGridListProps<T>, "layout" | "orientation">, RefAttributes<HTMLDivElement> {}

/**
 * A list whose rows can hold buttons and be selected. For plain choices use `ListBox`;
 * for columns use `Table`.
 *
 * @example
 * <GridList aria-label="Rules" selectionMode="multiple" items={[{ id: "1", name: "Coffee" }, { id: "2", name: "Rent" }]}>
 *   {(rule) => <GridListItem textValue={rule.name}>{rule.name}</GridListItem>}
 * </GridList>
 */
export function GridList<T extends object>({ className, ...props }: GridListProps<T>) {
  return (
    <RACGridList
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-grid-list", cls),
      )}
    />
  );
}

export interface GridListItemProps extends RACGridListItemProps, RefAttributes<HTMLDivElement> {}

/**
 * One row in a `GridList`. Pass `textValue` when the content is not plain text.
 *
 * @example
 * <GridList aria-label="Rules">
 *   <GridListItem id="coffee">Coffee</GridListItem>
 * </GridList>
 */
export function GridListItem({ className, children, textValue, ...props }: GridListItemProps) {
  return (
    <RACGridListItem
      {...props}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      className={composeRenderProps(className, (cls) =>
        cx("ct-grid-list__item", cls),
      )}
    >
      {composeRenderProps(children, (ch, { allowsDragging, isSelected, selectionMode }) => (
        <>
          {allowsDragging && (
            <Button slot="drag" className="ct-grid-list__drag" aria-label="Drag">
              <GripVertical size={16} aria-hidden="true" />
            </Button>
          )}
          {selectionMode === "multiple" && <Checkbox slot="selection" />}
          {selectionMode === "single" && <span className="ct-item-check">{isSelected && <Check size={14} aria-hidden="true" />}</span>}
          <span className="ct-grid-list__content">{ch}</span>
        </>
      ))}
    </RACGridListItem>
  );
}
