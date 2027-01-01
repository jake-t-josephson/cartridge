import {
  useContext,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { ChevronLeft } from "lucide-react";
import { StringsContext } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { ShellSlots } from "../../utils/shell-slots";
import { Link } from "../link";

function measureBottomBar(bar: HTMLElement | null) {
  if (!bar) return;
  const root = document.documentElement;
  const observer = new ResizeObserver(() => {
    root.style.setProperty("--ct-bottom-bar", `${bar.offsetHeight}px`);
  });
  observer.observe(bar);
  return () => {
    observer.disconnect();
    root.style.removeProperty("--ct-bottom-bar");
  };
}

export interface AppShellProps extends ComponentProps<"div"> {
  /** A `Sidebar` */
  sidebar?: ReactNode;
  /** The bar above the page, such as open pages. A `TitleBar` in here only shows on a phone. */
  topBar?: ReactNode;
  /** The bar on top of the page, such as `Breadcrumbs`. It names the page and shows the `actions` of the `Page` inside, which leaves its own title out. */
  header?: ReactNode;
  /** The bar below the page */
  footer?: ReactNode;
  /** Links in a bar that floats over the page on a phone, in place of the sidebar. The page scrolls behind it. A `NavigationMenu` with three icons and short names, then one with `onPress` that opens the rest in a `Dialog` from the bottom. Put the page in a `SwipeView` to swipe between those in the bar. Anything else in here, such as a player, floats above the links. A single `Button` stands beside them instead, such as the player when it's tucked away. */
  bottomBar?: ReactNode;
  /** The page. Only this part scrolls. */
  children: ReactNode;
}

/**
 * The frame around every page of an app: a sidebar, bars, and a panel that scrolls. Render
 * it once, around your router. On a phone only the page, `topBar` and `bottomBar` show.
 *
 * @example
 * <AppShell
 *   sidebar={<Sidebar title="Loot"><Text>Links</Text></Sidebar>}
 *   header={<Text>Dashboard</Text>}
 *   bottomBar={
 *     <NavigationMenu aria-label="Main pages">
 *       <NavigationMenuItem href="/henge" isCurrent>Dashboard</NavigationMenuItem>
 *       <NavigationMenuItem href="/henge/transactions">Transactions</NavigationMenuItem>
 *     </NavigationMenu>
 *   }
 * >
 *   <Page title="Dashboard">Content</Page>
 * </AppShell>
 */
export function AppShell({
  sidebar,
  topBar,
  header,
  footer,
  bottomBar,
  className,
  children,
  ...props
}: AppShellProps) {
  const strings = useContext(StringsContext);
  const { isPreview } = useContext(ShellSlots);
  const [actions, setActions] = useState<HTMLElement | null>(null);
  const [side, setSide] = useState<HTMLElement | null>(null);
  const slots = useMemo(() => ({ actions, side, isPreview }), [actions, side, isPreview]);
  return (
    <div {...props} className={cx("ct-app-shell", className)}>
      {sidebar}
      <div className="ct-app-shell__main">
        {topBar && (
          <header className="ct-app-shell__bar" data-bar="top">
            {topBar}
          </header>
        )}
        <div className="ct-app-shell__panel">
          {header && (
            <div className="ct-app-shell__bar" data-bar="header">
              {header}
              <div
                role="region"
                aria-label={strings.pageActionsLabel}
                className="ct-app-shell__actions"
                ref={setActions}
              />
            </div>
          )}
          <div className="ct-app-shell__body">
            <ShellSlots value={slots}>
              <div className="ct-app-shell__page">{children}</div>
            </ShellSlots>
            <div className="ct-app-shell__side" ref={setSide} />
          </div>
        </div>
        {footer && (
          <footer className="ct-app-shell__bar" data-bar="footer">
            {footer}
          </footer>
        )}
        {bottomBar && (
          <div
            className="ct-app-shell__bar"
            data-bar="bottom"
            ref={isPreview ? undefined : measureBottomBar}
          >
            {bottomBar}
          </div>
        )}
      </div>
    </div>
  );
}

export interface SidebarProps extends Omit<ComponentProps<"aside">, "title"> {
  /** The app's name. Hidden when collapsed. */
  title?: ReactNode;
  /** An `img`, beside the title */
  logo?: ReactNode;
  /** At the bottom, such as who is signed in */
  footer?: ReactNode;
  /** Icons only. Give each link an `aria-label` and a `Tooltip`. */
  isCollapsed?: boolean;
  /** `NavigationMenu orientation="vertical"` */
  children: ReactNode;
}

/**
 * The side of an `AppShell`: a logo, the links, and a footer. The links scroll.
 *
 * @example
 * <Sidebar title="Loot">
 *   <NavigationMenu orientation="vertical">
 *     <NavigationMenuItem href="/henge" isCurrent>Dashboard</NavigationMenuItem>
 *     <NavigationMenuItem href="/henge/transactions">Transactions</NavigationMenuItem>
 *   </NavigationMenu>
 * </Sidebar>
 */
export function Sidebar({
  title,
  logo,
  footer,
  isCollapsed,
  className,
  children,
  ...props
}: SidebarProps) {
  return (
    <aside
      {...props}
      className={cx("ct-sidebar", className)}
      data-collapsed={isCollapsed || undefined}
    >
      <div className="ct-sidebar__header">
        {logo}
        {!isCollapsed && title && <span className="ct-sidebar__title">{title}</span>}
      </div>
      {!isCollapsed && <div className="ct-stripe" aria-hidden="true" />}
      <div className="ct-sidebar__body">{children}</div>
      {footer && <div className="ct-sidebar__footer">{footer}</div>}
    </aside>
  );
}

export interface TitleBarProps extends Omit<ComponentProps<"div">, "title"> {
  /** The page people are on, or the app's name on its home page. It is the page's heading: on a phone `Page` hides its own `title` under it. */
  title: ReactNode;
  /** An `img` beside the title, or a `Button` holding one, such as to switch apps. For main pages. */
  logo?: ReactNode;
  /** The page one level up. Leave out on a main page. */
  backHref?: string;
  /** The name of that page */
  backLabel?: ReactNode;
  /** One or two icon buttons, on the right */
  actions?: ReactNode;
}

/**
 * The top bar on a phone, in place of `Breadcrumbs`: the page's title, and a way back up.
 * Pass it to the `topBar` of an `AppShell`, which hides it on a wider screen.
 *
 * @example
 * <TitleBar title="Push" backHref="/vale/plans" backLabel="Plans" />
 *
 * @example
 * <TitleBar title="Stamina" logo={<img src="/logo.svg" alt="" />} />
 */
export function TitleBar({
  title,
  logo,
  backHref,
  backLabel,
  actions,
  className,
  ...props
}: TitleBarProps) {
  const strings = useContext(StringsContext);
  return (
    <div
      {...props}
      className={cx("ct-title-bar", className)}
      data-inside={backHref ? true : undefined}
    >
      {backHref ? (
        <>
          <Link href={backHref} isQuiet className="ct-title-bar__back">
            <ChevronLeft aria-hidden="true" />
            <span className="ct-title-bar__text">{backLabel ?? strings.backLabel}</span>
          </Link>
          <h1 className="ct-title-bar__title ct-title-bar__text">{title}</h1>
        </>
      ) : (
        <div className="ct-title-bar__main">
          {logo}
          <h1 className="ct-title-bar__title ct-title-bar__text">{title}</h1>
        </div>
      )}
      <div className="ct-title-bar__actions">{actions}</div>
    </div>
  );
}
