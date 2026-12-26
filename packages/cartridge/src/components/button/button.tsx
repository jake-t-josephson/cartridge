import {
  Button as RACButton,
  type ButtonProps as RACButtonProps,
  Link as RACLink,
  type LinkProps as RACLinkProps,
  ToggleButton as RACToggleButton,
  type ToggleButtonProps as RACToggleButtonProps,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { ActionTone, Size, Variant } from "../../vocabulary";
import { Spinner } from "../spinner";

interface ButtonLook {
  /** `solid` for the one main action, `outline` for the rest, `ghost` for quiet ones, `link` inside text */
  variant?: Variant;
  /** `danger` when it destroys something. Works with every variant. */
  tone?: ActionTone;
  size?: Size;
}

export interface ButtonProps extends RACButtonProps, ButtonLook, RefAttributes<HTMLButtonElement> {}

/**
 * Does something when pressed. Use `onPress`, not `onClick`; `isPending` shows a spinner
 * and blocks presses. Icons go in the children. To go to another page use `LinkButton`.
 *
 * @example
 * <Button variant="outline" tone="danger" onPress={() => console.log("remove")}>Remove</Button>
 */
export function Button({ variant = "solid", tone = "neutral", size = "md", className, children, ...props }: ButtonProps) {
  return (
    <RACButton
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-button", cls))}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
    >
      {composeRenderProps(children, (content, { isPending }) =>
        isPending ? (
          <>
            <Spinner size="sm" />
            <span className="ct-button__pending">{content}</span>
          </>
        ) : (
          content
        ),
      )}
    </RACButton>
  );
}

export interface IconButtonProps extends RACButtonProps, ButtonLook, RefAttributes<HTMLButtonElement> {
  /** What it does, for screen readers. Required because there is no visible text. */
  "aria-label": string;
}

/**
 * A square button with only an icon, for actions people already recognise.
 * If the icon needs explaining, use `Button` with text.
 *
 * @example
 * <IconButton aria-label="Close" variant="ghost" size="sm">✕</IconButton>
 */
export function IconButton({ variant = "solid", tone = "neutral", size = "md", className, children, ...props }: IconButtonProps) {
  return (
    <RACButton
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-button", "ct-button--icon", cls))}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
    >
      {composeRenderProps(children, (content, { isPending }) => (isPending ? <Spinner size="sm" /> : content))}
    </RACButton>
  );
}

export interface LinkButtonProps extends RACLinkProps, ButtonLook, RefAttributes<HTMLAnchorElement> {}

/**
 * Goes to another page but looks like a button. For a link inside a sentence use `Link`.
 *
 * @example
 * <LinkButton href="/henge/budgeting" variant="outline">Open budget</LinkButton>
 */
export function LinkButton({ variant = "solid", tone = "neutral", size = "md", className, ...props }: LinkButtonProps) {
  return (
    <RACLink
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-button", cls))}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
    />
  );
}

export interface ToggleButtonProps
  extends RACToggleButtonProps,
    Omit<ButtonLook, "tone">,
    RefAttributes<HTMLButtonElement> {}

/**
 * Stays pressed until pressed again. Put several in a `ToggleGroup`. For a setting that
 * takes effect at once, use `Switch`.
 *
 * @example
 * <ToggleButton onChange={(isSelected) => console.log(isSelected)}>Show hidden</ToggleButton>
 */
export function ToggleButton({ variant = "outline", size = "md", className, ...props }: ToggleButtonProps) {
  return (
    <RACToggleButton
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-button", "ct-button--toggle", cls))}
      data-variant={variant}
      data-tone="neutral"
      data-size={size}
    />
  );
}
