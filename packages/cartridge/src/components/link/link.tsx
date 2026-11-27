import {
  Link as RACLink,
  type LinkProps as RACLinkProps,
  composeRenderProps,
} from "react-aria-components";

export interface LinkProps extends RACLinkProps {
  variant?: "default" | "muted" | "nav";
}

export function Link({ variant = "default", className, ...props }: LinkProps) {
  return (
    <RACLink
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-link", cls].filter(Boolean).join(" "),
      )}
      data-variant={variant}
    />
  );
}
