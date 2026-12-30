import {
  createContext,
  useContext,
  useEffect,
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
import { Tooltip, TooltipTrigger } from "../tooltip";
import { cx } from "../../utils/cx";
import type { Placement } from "../../vocabulary";
import { ChevronDown } from "lucide-react";

type Orientation = "horizontal" | "vertical";
const OrientationContext = createContext<Orientation>("horizontal");
const IconOnlyContext = createContext(false);
const CloseContext = createContext<(() => void) | undefined>(undefined);

export interface NavigationMenuProps extends ComponentProps<"nav"> {
  /** `vertical` is a sidebar. Its `NavigationMenuTrigger`s open in place instead of over the page. */
  orientation?: Orientation;
  /** Just icons, in a row that continues on the next line. For places people know by their picture, such as the apps of a suite. Give each item an `aria-label`: it shows to people who point at it. */
  isIconOnly?: boolean;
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
 *
 * @example
 * <NavigationMenu aria-label="Apps" isIconOnly>
 *   <NavigationMenuItem href="/loot" aria-label="Loot" aria-current="page">💎</NavigationMenuItem>
 *   <NavigationMenuItem href="/quest" aria-label="Quest">🚩</NavigationMenuItem>
 * </NavigationMenu>
 */
export function NavigationMenu({
  children,
  orientation = "horizontal",
  isIconOnly = false,
  "aria-label": ariaLabel = "Main navigation",
  className,
  ...props
}: NavigationMenuProps) {
  const list = useRef<HTMLUListElement>(null);
  const centered = useRef<Element>(null);

  useEffect(() => {
    const strip = list.current;
    const current = strip?.querySelector('[aria-current="page"]') ?? null;
    if (!strip || !current || current === centered.current) return;
    const isFirst = centered.current === null;
    centered.current = current;
    if (strip.scrollWidth <= strip.clientWidth) return;
    const { left, width } = current.getBoundingClientRect();
    const middle = strip.getBoundingClientRect().left + strip.clientWidth / 2;
    strip.scrollBy({
      left: left + width / 2 - middle,
      behavior: isFirst ? "instant" : "smooth",
    });
  });

  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      className={cx("ct-nav-menu", className)}
      data-orientation={orientation}
      data-icon-only={isIconOnly || undefined}
    >
      <OrientationContext value={orientation}>
        <IconOnlyContext value={isIconOnly}>
          <ul className="ct-nav-menu__list" role="list" ref={list}>
            {children}
          </ul>
        </IconOnlyContext>
      </OrientationContext>
    </nav>
  );
}

export interface NavigationMenuItemProps extends Omit<LinkProps, "href"> {
  /** Where it goes. Leave it out, with `onPress`, for a button among the links, such as New page, or with `isDisabled` for a page that isn't ready. */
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
  const isIconOnly = useContext(IconOnlyContext);
  if (props.href === undefined && onPress && !props.isDisabled)
    return (
      <li className="ct-nav-menu__item">
        <Button
          className="ct-nav-menu__trigger"
          aria-label={props["aria-label"]}
          onPress={(event) => {
            onPress(event);
            close?.();
          }}
        >
          {children as ReactNode}
        </Button>
      </li>
    );
  const link = (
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
  );
  return (
    <li className="ct-nav-menu__item">
      {isIconOnly ? (
        <TooltipTrigger delay={200}>
          {link}
          <Tooltip>{props["aria-label"]}</Tooltip>
        </TooltipTrigger>
      ) : (
        link
      )}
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
