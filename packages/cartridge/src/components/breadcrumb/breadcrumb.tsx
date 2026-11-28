import {
  Breadcrumbs as RACBreadcrumbs,
  Breadcrumb as RACBreadcrumb,
  type BreadcrumbsProps,
  type BreadcrumbProps,
  composeRenderProps,
} from "react-aria-components";

export { type BreadcrumbsProps, type BreadcrumbProps };

export function Breadcrumbs<T extends object>({ className, ...props }: BreadcrumbsProps<T>) {
  return (
    <RACBreadcrumbs
      {...props}
      className={["ct-breadcrumbs", className as string | undefined].filter(Boolean).join(" ")}
    />
  );
}

export function BreadcrumbItem({ className, children, ...props }: BreadcrumbProps) {
  return (
    <RACBreadcrumb
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-breadcrumb__item", cls].filter(Boolean).join(" "),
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
