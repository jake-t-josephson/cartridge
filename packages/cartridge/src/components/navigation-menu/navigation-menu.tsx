import {
  createContext,
  useContext,
  useState,
  useRef,
  useId,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Popover, Button, composeRenderProps } from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import { Link } from "../link";
import type { LinkProps } from "../link";
import { cx } from "../../utils/cx";
import type { Placement } from "../../vocabulary";
import { ChevronDown } from "lucide-react";

type Orientation = "horizontal" | "vertical";
const OrientationContext = createContext<Orientation>("horizontal");
const CloseContext = createContext<(() => void) | undefined>(undefined);

export interface NavigationMenuProps extends ComponentProps<"nav"> {
  /** `vertical` is a sidebar. Its `NavigationMenuTrigger`s open in place instead of over the page. */
  orientation?: Orientation;
}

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
  orientation = "horizontal",
  "aria-label": ariaLabel = "Main navigation",
  className,
  ...props
}: NavigationMenuProps) {
  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      className={cx("ct-nav-menu", className)}
      data-orientation={orientation}
    >
      <OrientationContext value={orientation}>
        <ul className="ct-nav-menu__list" role="list">
          {children}
        </ul>
      </OrientationContext>
    </nav>
  );
}

export interface NavigationMenuItemProps extends Omit<LinkProps, "href"> {
  /** Where it goes. Leave out, with `isDisabled`, for a page that isn't ready. */
  href?: string;
}

/**
 * One link. Set `aria-current="page"` on the page people are on.
 *
 * @example
 * <NavigationMenu>
 *   <NavigationMenuItem href="/" aria-current="page">Home</NavigationMenuItem>
 * </NavigationMenu>
 */
export function NavigationMenuItem({
  children,
  className,
  onPress,
  ...props
}: NavigationMenuItemProps) {
  const close = useContext(CloseContext);
  return (
    <li className="ct-nav-menu__item">
      <Link
        {...(props as LinkProps)}
        onPress={(event) => {
          onPress?.(event);
          close?.();
        }}
        className={composeRenderProps(className, (cls) => cx("ct-nav-menu__link", cls))}
      >
        {children}
      </Link>
    </li>
  );
}

export interface NavigationMenuTriggerProps {
  /** Text on the button */
  label: ReactNode;
  /** The page people are on is inside. Show that page's icon and name as the `label`. */
  isCurrent?: boolean;
  /** One `NavigationMenuContent` */
  children: ReactNode;
  /** Where the panel opens. Not used in a vertical menu. */
  placement?: Placement;
  defaultOpen?: boolean;
}

/**
 * Opens more links: in a panel, or in place when the menu is vertical.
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
  isCurrent,
  placement = "bottom start",
  defaultOpen = false,
}: NavigationMenuTriggerProps) {
  const isVertical = useContext(OrientationContext) === "vertical";
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const scopeAttrs = useScopeAttrs();
  const panelId = useId();
  const triggerId = useId();

  return (
    <li className="ct-nav-menu__item">
      <Button
        ref={triggerRef}
        id={triggerId}
        className="ct-nav-menu__trigger"
        aria-expanded={isOpen}
        aria-current={isCurrent ? "page" : undefined}
        aria-controls={panelId}
        onPress={() => setIsOpen((v) => !v)}
      >
        {label}
        <ChevronDown className="ct-nav-menu__chevron" aria-hidden="true" />
      </Button>
      {isVertical ? (
        <div id={panelId} hidden={!isOpen}>
          {children}
        </div>
      ) : (
        <Popover
          {...scopeAttrs}
          triggerRef={triggerRef}
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          placement={placement}
          className="ct-nav-menu__panel"
          aria-labelledby={triggerId}
        >
          <CloseContext value={() => setIsOpen(false)}>
            <div id={panelId}>{children}</div>
          </CloseContext>
        </Popover>
      )}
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
export function NavigationMenuContent({
  className,
  ...props
}: NavigationMenuContentProps) {
  return <ul role="list" {...props} className={cx("ct-nav-menu__content", className)} />;
}
