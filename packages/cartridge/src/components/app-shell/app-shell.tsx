import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface AppShellProps extends ComponentProps<"div"> {
  /** A `Sidebar` */
  sidebar?: ReactNode;
  /** The bar above the page, such as open pages */
  topBar?: ReactNode;
  /** The bar inside the page's panel, such as `Breadcrumbs` */
  header?: ReactNode;
  /** The bar below the page */
  footer?: ReactNode;
  /** Links along the bottom on a phone, in place of the sidebar. A `NavigationMenu` with up to five icons and short names, the last one a `NavigationMenuTrigger` for the rest. */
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
 *       <NavigationMenuItem href="/henge" aria-current="page">Dashboard</NavigationMenuItem>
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
            </div>
          )}
          <div className="ct-app-shell__page">{children}</div>
        </div>
        {footer && (
          <footer className="ct-app-shell__bar" data-bar="footer">
            {footer}
          </footer>
        )}
        {bottomBar && (
          <div className="ct-app-shell__bar" data-bar="bottom">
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
 *     <NavigationMenuItem href="/henge" aria-current="page">Dashboard</NavigationMenuItem>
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
