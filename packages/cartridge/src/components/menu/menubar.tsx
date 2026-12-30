import {
  MenuTrigger,
  Toolbar,
  type MenuTriggerProps,
  type ToolbarProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { Button } from "../button";
import { Menu, type MenuProps } from "./menu";

export interface MenubarProps extends ToolbarProps, RefAttributes<HTMLDivElement> {}

/**
 * A row of menus, as in a desktop app. Arrow keys move between them.
 * For links between pages, use `NavigationMenu`.
 *
 * @example
 * <Menubar aria-label="Editor">
 *   <MenubarMenu label="File">
 *     <MenuItem id="save" shortcut="⌘S">Save</MenuItem>
 *   </MenubarMenu>
 * </Menubar>
 */
export function Menubar({ className, ...props }: MenubarProps) {
  return (
    <Toolbar
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-menubar", cls))}
    />
  );
}

export interface MenubarMenuProps
  extends
    Pick<MenuTriggerProps, "isOpen" | "defaultOpen" | "onOpenChange">,
    Pick<MenuProps<object>, "onAction"> {
  /** The word in the bar that opens it */
  label: ReactNode;
  /** `MenuItem`, `MenuSection` and `Separator` */
  children: ReactNode;
}

/**
 * One menu in a `Menubar`.
 *
 * @example
 * <Menubar aria-label="Editor">
 *   <MenubarMenu label="Edit" onAction={(id) => console.log(id)}>
 *     <MenuItem id="undo">Undo</MenuItem>
 *   </MenubarMenu>
 * </Menubar>
 */
export function MenubarMenu({
  label,
  children,
  onAction,
  ...triggerProps
}: MenubarMenuProps) {
  return (
    <MenuTrigger {...triggerProps}>
      <Button variant="ghost" size="sm">
        {label}
      </Button>
      <Menu onAction={onAction}>{children}</Menu>
    </MenuTrigger>
  );
}
