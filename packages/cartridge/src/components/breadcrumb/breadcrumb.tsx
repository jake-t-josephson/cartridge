import {
  Breadcrumbs as RACBreadcrumbs,
  Breadcrumb as RACBreadcrumb,
  type BreadcrumbsProps,
  type BreadcrumbProps,
  composeRenderProps,
} from "react-aria-components";
import { cx } from "../../utils/cx";

export { type BreadcrumbsProps, type BreadcrumbProps };

export function Breadcrumbs<T extends object>({ className, ...props }: BreadcrumbsProps<T>) {
  return (
    <RACBreadcrumbs
      {...props}
      className={cx("ct-breadcrumbs", className as string | undefined)}
    />
  );
}

export function BreadcrumbItem({ className, children, ...props }: BreadcrumbProps) {
  return (
    <RACBreadcrumb
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-breadcrumb__item", cls),
      )}
    >
      {composeRenderProps(children, (ch, { isCurrent }) => (
        <>
          {ch}
          {!isCurrent && (
            <span className="ct-breadcrumb__sep" aria-hidden="true">/</span>
          )}
        </>
      ))}
    </RACBreadcrumb>
  );
}
