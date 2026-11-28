import {
  Menu as RACMenu,
  type MenuProps as RACMenuProps,
  MenuItem as RACMenuItem,
  type MenuItemProps as RACMenuItemProps,
  MenuTrigger as RACMenuTrigger,
  type MenuTriggerProps as RACMenuTriggerProps,
  MenuSection as RACMenuSection,
  type MenuSectionProps as RACMenuSectionProps,
  Separator,
  Popover,
  Header,
  Collection,
  composeRenderProps,
  SubmenuTrigger,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode } from "react";

// ── MenuTrigger ───────────────────────────────────────────────────────────────

export interface MenuTriggerProps extends RACMenuTriggerProps {
  children: ReactNode;
}

export function MenuTrigger(props: MenuTriggerProps) {
  return <RACMenuTrigger {...props} />;
}

// ── Menu ──────────────────────────────────────────────────────────────────────

export interface MenuProps<T extends object> extends RACMenuProps<T> {
  children: ReactNode;
  placement?: "bottom" | "bottom start" | "bottom end" | "top" | "top start" | "top end";
}

export function Menu<T extends object>({
  className,
  placement = "bottom start",
  children,
  ...props
}: MenuProps<T>) {
  const scopeAttrs = useScopeAttrs();
  return (
    <Popover {...scopeAttrs} placement={placement} className="ct-menu">
      <RACMenu
        {...props}
        className={composeRenderProps(className, (cls) =>
          ["ct-menu__list", cls].filter(Boolean).join(" "),
        )}
      >
        {children}
      </RACMenu>
    </Popover>
  );
}

// ── MenuItem ──────────────────────────────────────────────────────────────────

export interface MenuItemProps extends RACMenuItemProps {
  children: ReactNode;
  /** Shows a right-arrow indicator for submenu items */
  hasSubmenu?: boolean;
}

export function MenuItem({ className, hasSubmenu, children, ...props }: MenuItemProps) {
  return (
    <RACMenuItem
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-menu__item", cls].filter(Boolean).join(" "),
      )}
    >
      {composeRenderProps(children, (ch) => (
        <>
          <span className="ct-menu__item-label">{ch}</span>
          {hasSubmenu && (
            <svg className="ct-menu__submenu-arrow" viewBox="0 0 6 10" aria-hidden="true">
              <polyline points="1,1 5,5 1,9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </>
      ))}
    </RACMenuItem>
  );
}

// ── MenuSection ───────────────────────────────────────────────────────────────

export interface MenuSectionProps<T> extends RACMenuSectionProps<T> {
  title?: string;
  children: ReactNode;
}

export function MenuSection<T extends object>({
  title,
  children,
  ...props
}: MenuSectionProps<T>) {
  return (
    <RACMenuSection {...props} className="ct-menu__section">
      {title && <Header className="ct-menu__section-label">{title}</Header>}
      <Collection items={props.items}>{children}</Collection>
    </RACMenuSection>
  );
}

// ── MenuSeparator ─────────────────────────────────────────────────────────────

export function MenuSeparator() {
  return <Separator className="ct-menu__separator" />;
}

export { SubmenuTrigger };
