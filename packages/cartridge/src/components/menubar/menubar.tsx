import {
  MenuTrigger as RACMenuTrigger,
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  Separator as RACSeparator,
  type MenuTriggerProps,
  type MenuProps,
  type MenuItemProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { useScopeAttrs } from "../../provider/ui-provider";

// ── Menubar container ───────────────────────────────────────────────────────

export interface MenubarProps {
  children: ReactNode;
  "aria-label"?: string;
  className?: string;
}

export function Menubar({ children, "aria-label": ariaLabel, className }: MenubarProps) {
  return (
    <div
      role="menubar"
      aria-label={ariaLabel}
      className={["ct-menubar", className].filter(Boolean).join(" ")}
    >
      {children}
    </div>
  );
}

// ── MenubarMenu ─────────────────────────────────────────────────────────────

export interface MenubarMenuProps {
  label: ReactNode;
  children: ReactNode;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function MenubarMenu({ label, children, ...triggerProps }: MenubarMenuProps) {
  return (
    <RACMenuTrigger {...triggerProps}>
      <button type="button" className="ct-menubar__trigger">
        {label}
      </button>
      <MenubarPopover>{children}</MenubarPopover>
    </RACMenuTrigger>
  );
}

// ── Internal popover wrapper ────────────────────────────────────────────────

function MenubarPopover({ children }: { children: ReactNode }) {
  const scopeAttrs = useScopeAttrs();
  // Using RACMenu's built-in Popover rendering via its own trigger
  return (
    <RACMenu
      {...(scopeAttrs as MenuProps<object>)}
      className="ct-menubar__menu ct-menu__list"
    >
      {children}
    </RACMenu>
  );
}

// ── MenubarItem ─────────────────────────────────────────────────────────────

export interface MenubarItemProps extends MenuItemProps {
  shortcut?: string;
}

export function MenubarItem({ shortcut, className, children, ...props }: MenubarItemProps) {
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
          {shortcut && <span className="ct-menu__item-shortcut">{shortcut}</span>}
        </>
      ))}
    </RACMenuItem>
  );
}

// ── MenubarSeparator ─────────────────────────────────────────────────────────

export function MenubarSeparator() {
  return <RACSeparator className="ct-menu__separator" />;
}
