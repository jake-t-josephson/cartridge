import { useState, useRef, useId, type ComponentProps, type ReactNode } from "react";
import { Popover, Button, type Placement, composeRenderProps } from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import { Link } from "../link";
import type { LinkProps } from "../link";
import { cx } from "../../utils/cx";
import { ChevronDown } from "lucide-react";

export interface NavigationMenuProps extends ComponentProps<"nav"> {}

/**
 * The main links of a site or app. For commands use `Menubar`.
 *
 * @example
 * <NavigationMenu aria-label="Main">
 *   <NavigationMenuItem href="/" aria-current="page">Home</NavigationMenuItem>
 *   <NavigationMenuTrigger label="More">
 *     <NavigationMenuContent>
 *       <NavigationMenuItem href="/rules">Rules</NavigationMenuItem>
 *     </NavigationMenuContent>
 *   </NavigationMenuTrigger>
 * </NavigationMenu>
 */
export function NavigationMenu({
  children,
  "aria-label": ariaLabel = "Main navigation",
  className,
  ...props
}: NavigationMenuProps) {
  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      className={cx("ct-nav-menu", className)}
    >
      <ul className="ct-nav-menu__list" role="list">
        {children}
      </ul>
    </nav>
  );
}

export interface NavigationMenuItemProps extends LinkProps {}

/**
 * One link. Set `aria-current="page"` on the page people are on.
 *
 * @example
 * <NavigationMenu>
 *   <NavigationMenuItem href="/" aria-current="page">Home</NavigationMenuItem>
 * </NavigationMenu>
 */
export function NavigationMenuItem({ children, className, ...props }: NavigationMenuItemProps) {
  return (
    <li className="ct-nav-menu__item">
      <Link {...props} className={composeRenderProps(className, (cls) => cx("ct-nav-menu__link", cls))}>
        {children}
      </Link>
    </li>
  );
}

export interface NavigationMenuTriggerProps {
  /** Text on the button */
  label: ReactNode;
  /** One `NavigationMenuContent` */
  children: ReactNode;
  placement?: Placement;
}

/**
 * Opens a panel with more links.
 *
 * @example
 * <NavigationMenu>
 *   <NavigationMenuTrigger label="More">
 *     <NavigationMenuContent>
 *       <NavigationMenuItem href="/rules">Rules</NavigationMenuItem>
 *     </NavigationMenuContent>
 *   </NavigationMenuTrigger>
 * </NavigationMenu>
 */
export function NavigationMenuTrigger({
  label,
  children,
  placement = "bottom start",
}: NavigationMenuTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const scopeAttrs = useScopeAttrs();
  const panelId = useId();

  return (
    <li className="ct-nav-menu__item">
      <Button
        ref={triggerRef}
        className="ct-nav-menu__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onPress={() => setIsOpen((v) => !v)}
      >
        {label}
        <ChevronDown className="ct-nav-menu__chevron" aria-hidden="true" />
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
        <div id={panelId}>{children}</div>
      </Popover>
    </li>
  );
}

export interface NavigationMenuContentProps extends ComponentProps<"ul"> {}

/**
 * The list of links inside a `NavigationMenuTrigger`.
 *
 * @example
 * <NavigationMenu>
 *   <NavigationMenuTrigger label="More">
 *     <NavigationMenuContent>
 *       <NavigationMenuItem href="/tags">Tags</NavigationMenuItem>
 *     </NavigationMenuContent>
 *   </NavigationMenuTrigger>
 * </NavigationMenu>
 */
export function NavigationMenuContent({ className, ...props }: NavigationMenuContentProps) {
  return (
    <ul role="list" {...props} className={cx("ct-nav-menu__content", className)} />
  );
}
