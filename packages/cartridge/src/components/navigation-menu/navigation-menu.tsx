import { useState, useRef } from "react";
import type { ReactNode } from "react";
import { Popover, type Placement } from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import { Link } from "../link";
import type { LinkProps } from "../link";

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
      className={["ct-nav-menu", className].filter(Boolean).join(" ")}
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
        className={["ct-nav-menu__link", className as string | undefined].filter(Boolean).join(" ")}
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
      <button
        ref={triggerRef}
        type="button"
        className="ct-nav-menu__trigger"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((v) => !v)}
      >
        {label}
        <svg className="ct-nav-menu__chevron" viewBox="0 0 12 8" aria-hidden="true">
          <polyline points="1,1 6,7 11,1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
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
    <div className={["ct-nav-menu__content", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
