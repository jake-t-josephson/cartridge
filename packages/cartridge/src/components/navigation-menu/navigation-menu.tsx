import { useState, useRef } from "react";
import type { ReactNode } from "react";
import { Popover, Button, type Placement, composeRenderProps } from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import { Link } from "../link";
import type { LinkProps } from "../link";
import { cx } from "../../utils/cx";

// ── NavigationMenu container ────────────────────────────────────────────────

export interface NavigationMenuProps {
  children: ReactNode;
  "aria-label"?: string;
  className?: string;
}

export function NavigationMenu({
  children,
  "aria-label": ariaLabel = "Main navigation",
  className,
}: NavigationMenuProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cx("ct-nav-menu", className)}
    >
      <ul className="ct-nav-menu__list" role="list">
        {children}
      </ul>
    </nav>
  );
}

// ── NavigationMenuItem — simple link ────────────────────────────────────────

export interface NavigationMenuItemProps extends LinkProps {
  children: ReactNode;
}

export function NavigationMenuItem({ children, className, ...props }: NavigationMenuItemProps) {
  return (
    <li className="ct-nav-menu__item">
      <Link
        {...props}
        className={composeRenderProps(className, (cls) => cx("ct-nav-menu__link", cls))}
      >
        {children}
      </Link>
    </li>
  );
}

// ── NavigationMenuTrigger — item with dropdown ───────────────────────────────

export interface NavigationMenuTriggerProps {
  label: ReactNode;
  children: ReactNode;
  placement?: Placement;
}

export function NavigationMenuTrigger({
  label,
  children,
  placement = "bottom start",
}: NavigationMenuTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const scopeAttrs = useScopeAttrs();

  return (
    <li className="ct-nav-menu__item">
      <Button
        ref={triggerRef}
        className="ct-nav-menu__trigger"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onPress={() => setIsOpen((v) => !v)}
      >
        {label}
        <svg className="ct-nav-menu__chevron" viewBox="0 0 12 8" aria-hidden="true">
          <polyline points="1,1 6,7 11,1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Button>
      <Popover
        {...scopeAttrs}
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement={placement}
        className="ct-nav-menu__panel"
        isNonModal
      >
        {children}
      </Popover>
    </li>
  );
}

// ── NavigationMenuContent — panel content ────────────────────────────────────

export interface NavigationMenuContentProps {
  children: ReactNode;
  className?: string;
}

export function NavigationMenuContent({ children, className }: NavigationMenuContentProps) {
  return (
    <div className={cx("ct-nav-menu__content", className)}>
      {children}
    </div>
  );
}
