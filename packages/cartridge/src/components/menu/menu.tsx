import {
  Collection,
  Header,
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  type MenuItemProps as RACMenuItemProps,
  type MenuProps as RACMenuProps,
  MenuSection as RACMenuSection,
  type MenuSectionProps as RACMenuSectionProps,
  MenuTrigger as RACMenuTrigger,
  type MenuTriggerProps as RACMenuTriggerProps,
  Popover,
  type PopoverProps,
  SubmenuTrigger as RACSubmenuTrigger,
  type SubmenuTriggerProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { Check, ChevronRight } from "lucide-react";
import { useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import type { ActionTone } from "../../vocabulary";

export type { SubmenuTriggerProps };

export interface MenuTriggerProps extends RACMenuTriggerProps {
  /** The button first, then its `Menu` */
  children: ReactNode;
}

/**
 * Opens a `Menu` when its button is pressed.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">Actions</Button>
 *   <Menu onAction={(id) => console.log(id)}>
 *     <MenuItem id="rename">Rename</MenuItem>
 *     <MenuItem id="delete" tone="danger">Delete</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function MenuTrigger(props: MenuTriggerProps) {
  return <RACMenuTrigger {...props} />;
}

export interface MenuProps<T extends object> extends RACMenuProps<T>, RefAttributes<HTMLDivElement> {
  placement?: PopoverProps["placement"];
}

/**
 * A list of actions. Works inside `MenuTrigger`, `MenubarMenu`, `SubmenuTrigger` and
 * `ContextMenu`. To choose a value in a form, use `Select`.
 *
 * @example
 * <MenuTrigger>
 *   <Button isIconOnly aria-label="More">…</Button>
 *   <Menu>
 *     <MenuItem onAction={() => console.log("copy")} shortcut="⌘C">Copy</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function Menu<T extends object>({ className, placement, ...props }: MenuProps<T>) {
  const scopeAttrs = useScopeAttrs();
  return (
    <Popover {...scopeAttrs} {...(placement && { placement })} className="ct-menu">
      <RACMenu {...props} className={composeRenderProps(className, (cls) => cx("ct-menu__list", cls))} />
    </Popover>
  );
}

export interface MenuItemProps extends RACMenuItemProps, RefAttributes<HTMLDivElement> {
  /** `danger` for an action that destroys something */
  tone?: ActionTone;
  /** Keys to show beside it. Display only: you still handle the keys. */
  shortcut?: string;
}

/**
 * One action in a `Menu`. Shows a tick when the menu has a selection, and an arrow
 * when it opens a submenu.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">File</Button>
 *   <Menu>
 *     <MenuItem id="save" shortcut="⌘S">Save</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function MenuItem({ className, tone = "neutral", shortcut, children, ...props }: MenuItemProps) {
  return (
    <RACMenuItem
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-menu__item", cls))}
      data-tone={tone}
    >
      {composeRenderProps(children, (content, { hasSubmenu, isSelected, selectionMode }) => (
        <>
          {selectionMode !== "none" && (
            <span className="ct-item-check">{isSelected && <Check size={14} aria-hidden="true" />}</span>
          )}
          <span className="ct-menu__item-label">{content}</span>
          {shortcut && <kbd className="ct-menu__item-shortcut">{shortcut}</kbd>}
          {hasSubmenu && <ChevronRight size={14} className="ct-menu__submenu-arrow" aria-hidden="true" />}
        </>
      ))}
    </RACMenuItem>
  );
}

export interface MenuSectionProps<T extends object> extends RACMenuSectionProps<T>, RefAttributes<HTMLElement> {
  title?: ReactNode;
}

/**
 * A titled group inside a `Menu`. To split without a title, use `Separator`.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">Edit</Button>
 *   <Menu>
 *     <MenuSection title="Clipboard">
 *       <MenuItem id="copy">Copy</MenuItem>
 *     </MenuSection>
 *     <Separator />
 *     <MenuItem id="delete" tone="danger">Delete</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function MenuSection<T extends object>({ title, children, items, className, ...props }: MenuSectionProps<T>) {
  return (
    <RACMenuSection {...props} className={cx("ct-menu__section", className)}>
      {title && <Header className="ct-menu__section-label">{title}</Header>}
      <Collection items={items}>{children}</Collection>
    </RACMenuSection>
  );
}

/**
 * Opens a second `Menu` from a `MenuItem`.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">File</Button>
 *   <Menu>
 *     <SubmenuTrigger>
 *       <MenuItem>Share</MenuItem>
 *       <Menu>
 *         <MenuItem id="email">Email</MenuItem>
 *       </Menu>
 *     </SubmenuTrigger>
 *   </Menu>
 * </MenuTrigger>
 */
export const SubmenuTrigger = RACSubmenuTrigger;
