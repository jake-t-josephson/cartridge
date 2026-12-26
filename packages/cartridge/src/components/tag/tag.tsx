import {
  Button,
  Label,
  Tag as RACTag,
  TagGroup as RACTagGroup,
  type TagGroupProps as RACTagGroupProps,
  TagList,
  type TagListProps,
  type TagProps as RACTagProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { X } from "lucide-react";
import { cx } from "../../utils/cx";
import type { Variant } from "../../vocabulary";

export interface TagProps extends RACTagProps, RefAttributes<HTMLDivElement> {}

/**
 * One label in a `TagGroup`; it does not work outside one. For a status, use `Badge`.
 *
 * @example
 * <TagGroup label="Tags" onRemove={(ids) => console.log(ids)}>
 *   <Tag id="trip">Trip</Tag>
 * </TagGroup>
 */
export function Tag({ className, children, textValue, ...props }: TagProps) {
  return (
    <RACTag
      {...props}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      className={composeRenderProps(className, (cls) => cx("ct-tag", cls))}
    >
      {composeRenderProps(children, (content, { allowsRemoving }) => (
        <>
          {content}
          {allowsRemoving && (
            <Button slot="remove" className="ct-tag__remove">
              <X size={12} aria-hidden="true" />
            </Button>
          )}
        </>
      ))}
    </RACTag>
  );
}

export interface TagGroupProps<T extends object>
  extends
    Omit<RACTagGroupProps, "children">,
    Pick<TagListProps<T>, "items" | "children" | "renderEmptyState">,
    RefAttributes<HTMLDivElement> {
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** `ghost` is quieter, such as for the open pages in a top bar */
  variant?: Extract<Variant, "outline" | "ghost">;
  /** Turn off to keep one line that scrolls sideways */
  isWrapped?: boolean;
}

/**
 * Labels people can pick, such as categories to filter a list by (`selectionMode`), or remove
 * (`onRemove`). Put `Tag`s directly inside.
 *
 * @example
 * <TagGroup label="Show" selectionMode="multiple" items={[{ id: "food", name: "Food" }]}>
 *   {(tag) => <Tag>{tag.name}</Tag>}
 * </TagGroup>
 */
export function TagGroup<T extends object>({
  label,
  variant = "outline",
  isWrapped = true,
  items,
  children,
  renderEmptyState,
  className,
  ...props
}: TagGroupProps<T>) {
  return (
    <RACTagGroup
      {...props}
      className={cx("ct-tag-group", className)}
      data-variant={variant}
      data-wrapped={isWrapped || undefined}
    >
      {label && <Label className="ct-tag-group__label">{label}</Label>}
      <TagList items={items} renderEmptyState={renderEmptyState} className="ct-tag-list">
        {children}
      </TagList>
    </RACTagGroup>
  );
}
