import {
  Tag as RACTag,
  TagGroup as RACTagGroup,
  TagList as RACTagList,
  Label,
  type TagProps as RACTagProps,
  type TagGroupProps as RACTagGroupProps,
  type TagListProps as RACTagListProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

// ── Tag ──────────────────────────────────────────────────────────────────────

export interface TagProps extends RACTagProps {
  /** Optional explicit text key for accessible remove label */
  textValue?: string;
}

export function Tag({ className, ...props }: TagProps) {
  return (
    <RACTag
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-tag", cls),
      )}
    />
  );
}

// ── TagGroup + TagList ────────────────────────────────────────────────────────

export interface TagGroupProps<T> extends Omit<RACTagGroupProps, "children"> {
  label?: string;
  items?: RACTagListProps<T>["items"];
  children: RACTagListProps<T>["children"];
  renderEmptyState?: RACTagListProps<T>["renderEmptyState"];
}

export function TagGroup<T extends object>({
  label,
  items,
  children,
  renderEmptyState,
  ...props
}: TagGroupProps<T>) {
  return (
    <RACTagGroup {...props} className="ct-tag-group">
      {label && <Label className="ct-tag-group__label">{label}</Label>}
      <TagList items={items} renderEmptyState={renderEmptyState}>
        {children}
      </TagList>
    </RACTagGroup>
  );
}

export interface TagListProps<T> extends RACTagListProps<T> {}

export function TagList<T extends object>({ className, ...props }: TagListProps<T>) {
  return (
    <RACTagList
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-tag-list", cls),
      )}
    />
  );
}
