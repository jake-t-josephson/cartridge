import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";
import { HeadingRow, type HeadingProps } from "../section/section";

export interface PageProps extends Omit<ComponentProps<"main">, "title">, HeadingProps {
  /** `narrow` for one form, `standard` for settings, `wide` for most pages, `full` for dense ones */
  width?: "narrow" | "standard" | "wide" | "full";
  /** Search and filters that stay visible at the top while the page scrolls. Keep it to one line. */
  toolbar?: ReactNode;
  /** In the middle of the screen, such as sign-in or an error */
  isCentered?: boolean;
}

/**
 * The main content of a page, with its title. Use one per page. The bars around it belong
 * to `AppShell`.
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
  isCentered,
  className,
  children,
  ...props
}: PageProps) {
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
        actions={actions}
        level="page"
      />
      {toolbar && <div className="ct-page__toolbar">{toolbar}</div>}
      {children}
    </main>
  );
}
