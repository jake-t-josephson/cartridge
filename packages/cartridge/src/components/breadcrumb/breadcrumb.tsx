import {
  Breadcrumb as RACBreadcrumb,
  type BreadcrumbProps,
  Breadcrumbs as RACBreadcrumbs,
  type BreadcrumbsProps as RACBreadcrumbsProps,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";

export interface BreadcrumbsProps<T extends object>
  extends RACBreadcrumbsProps<T>, RefAttributes<HTMLOListElement> {}

/**
 * Where this page sits, from the top down. The last item is the current page.
 *
 * @example
 * <Breadcrumbs>
 *   <BreadcrumbItem><Link href="/settings">Settings</Link></BreadcrumbItem>
 *   <BreadcrumbItem>Categories</BreadcrumbItem>
 * </Breadcrumbs>
 */
export function Breadcrumbs<T extends object>({
  className,
  ...props
}: BreadcrumbsProps<T>) {
  return <RACBreadcrumbs {...props} className={cx("ct-breadcrumbs", className)} />;
}

export interface BreadcrumbItemProps
  extends BreadcrumbProps, RefAttributes<HTMLLIElement> {}

/**
 * One step in `Breadcrumbs`. Put a `Link` in all but the last.
 *
 * @example
 * <Breadcrumbs>
 *   <BreadcrumbItem><Link href="/settings">Settings</Link></BreadcrumbItem>
 *   <BreadcrumbItem>Tags</BreadcrumbItem>
 * </Breadcrumbs>
 */
export function BreadcrumbItem({ className, children, ...props }: BreadcrumbItemProps) {
  return (
    <RACBreadcrumb
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-breadcrumb__item", cls))}
    >
      {composeRenderProps(children, (content, { isCurrent }) => (
        <>
          {isCurrent && typeof content === "string" ? (
            <span aria-current="page">{content}</span>
          ) : (
            content
          )}
          {!isCurrent && (
            <span className="ct-breadcrumb__sep" aria-hidden="true">
              /
            </span>
          )}
        </>
      ))}
    </RACBreadcrumb>
  );
}
