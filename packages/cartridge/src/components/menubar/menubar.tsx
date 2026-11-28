import {
  MenuTrigger as RACMenuTrigger,
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  Separator as RACSeparator,
  Button,
  type MenuTriggerProps,
  type MenuProps,
  type MenuItemProps,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode, KeyboardEvent } from "react";
import { useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";

// ── Menubar container ───────────────────────────────────────────────────────

export interface MenubarProps {
  children: ReactNode;
  "aria-label"?: string;
  className?: string;
}

export function Menubar({ children, "aria-label": ariaLabel, className }: MenubarProps) {
  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const triggers = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>(".ct-menubar__trigger"),
    );
    const idx = triggers.indexOf(document.activeElement as HTMLElement);
    if (idx === -1) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      triggers[(idx + 1) % triggers.length]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      triggers[(idx - 1 + triggers.length) % triggers.length]?.focus();
    }
  }

  return (
    <div
      role="menubar"
      aria-label={ariaLabel}
      className={cx("ct-menubar", className)}
      onKeyDown={handleKeyDown}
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
      <Button className="ct-menubar__trigger">{label}</Button>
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
        cx("ct-menu__item", cls),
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
