import { useContext, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../utils/cx";
import { ShellSlots } from "../../utils/shell-slots";
import { useIsPhone } from "../../utils/use-is-phone";
import { HeadingRow, type HeadingProps } from "../section/section";

export interface PageProps extends Omit<ComponentProps<"main">, "title">, HeadingProps {
  /** `narrow` for one form, `reading` for long text, `standard` for settings, `wide` for most pages, `full` for dense ones */
  width?: "narrow" | "reading" | "standard" | "wide" | "full";
  /** Search and filters that stay visible at the top while the page scrolls. Keep it to one line. */
  toolbar?: ReactNode;
  /** Shows the title in the page too when the `AppShell` header already names it. For one that says something else, such as "Workout done". */
  isTitleShown?: boolean;
  /** In the middle of the screen, such as sign-in or an error */
  isCentered?: boolean;
}

/**
 * The main content of a page, with its title. Use one per page. The bars around it belong
 * to `AppShell`: when it has a `header`, that names the page and holds the `actions`, so the
 * content starts right under it.
 *
 * @example
 * <Page title="Rules" description="Applied to new transactions on every sync." actions={<Button>New rule</Button>}>
 *   <Card>Contains “trader joe”</Card>
 * </Page>
 *
 * @example
 * <Page title="Bills" toolbar={<><SearchField aria-label="Search bills" /><Button variant="outline">Filters</Button></>}>
 *   <Card>Netflix</Card>
 * </Page>
 */
export function Page({
  title,
  description,
  actions,
  width = "wide",
  toolbar,
  isTitleShown = false,
  isCentered,
  className,
  children,
  ...props
}: PageProps) {
  const slots = useContext(ShellSlots);
  const isPhone = useIsPhone();
  const bar = isPhone || isCentered ? null : slots.actions;
  return (
    <main
      {...props}
      className={cx("ct-page", className)}
      data-width={width}
      data-centered={isCentered || undefined}
    >
      <HeadingRow
        title={title}
        description={description}
        actions={bar ? undefined : actions}
        level="page"
        isTitleHidden={bar !== null && !isTitleShown}
      />
      {bar && actions && createPortal(actions, bar)}
      {toolbar && <div className="ct-page__toolbar">{toolbar}</div>}
      {children}
    </main>
  );
}
