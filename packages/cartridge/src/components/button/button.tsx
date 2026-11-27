import {
  Button as RACButton,
  type ButtonProps as RACButtonProps,
  composeRenderProps,
  Link as RACLink,
  type LinkProps as RACLinkProps,
  ToggleButton as RACToggleButton,
  type ToggleButtonProps as RACToggleButtonProps,
} from "react-aria-components";
import { Spinner } from "../spinner/spinner";

type Variant = "solid" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

// ── Button ──────────────────────────────────────────────────────────────────

export interface ButtonProps extends RACButtonProps {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "solid", size = "md", className, children, ...props }: ButtonProps) {
  return (
    <RACButton
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-button", cls].filter(Boolean).join(" "),
      )}
      data-variant={variant}
      data-size={size}
    >
      {composeRenderProps(children, (ch, { isPending }) =>
        isPending ? (
          <>
            <Spinner />
            <span style={{ visibility: "hidden" }}>{ch}</span>
          </>
        ) : (
          ch
        ),
      )}
    </RACButton>
  );
}

// ── IconButton ───────────────────────────────────────────────────────────────

export interface IconButtonProps extends RACButtonProps {
  variant?: Variant;
  size?: Size;
  /** Accessible label — required since there is no visible text. */
  "aria-label": string;
}

export function IconButton({ variant = "solid", size = "md", className, ...props }: IconButtonProps) {
  return (
    <RACButton
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-button", "ct-button--icon", cls].filter(Boolean).join(" "),
      )}
      data-variant={variant}
      data-size={size}
    />
  );
}

// ── LinkButton ───────────────────────────────────────────────────────────────

export interface LinkButtonProps extends RACLinkProps {
  variant?: Variant;
  size?: Size;
}

export function LinkButton({ variant = "solid", size = "md", className, ...props }: LinkButtonProps) {
  return (
    <RACLink
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-button", cls].filter(Boolean).join(" "),
      )}
      data-variant={variant}
      data-size={size}
    />
  );
}

// ── ToggleButton ─────────────────────────────────────────────────────────────

export interface ToggleButtonProps extends RACToggleButtonProps {
  variant?: Variant;
  size?: Size;
}

export function ToggleButton({ variant = "outline", size = "md", className, ...props }: ToggleButtonProps) {
  return (
    <RACToggleButton
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-button", "ct-button--toggle", cls].filter(Boolean).join(" "),
      )}
      data-variant={variant}
      data-size={size}
    />
  );
}
