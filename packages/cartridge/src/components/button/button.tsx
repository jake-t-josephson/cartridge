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

type ButtonLabel =
  | {
      /** Square, for just an icon people already recognise. Needs an `aria-label`. */
      isIconOnly?: false;
      /** What it does, for screen readers. Required with `isIconOnly`. */
      "aria-label"?: string;
    }
  | { isIconOnly: true; "aria-label": string };

interface PressProps extends Omit<RACButtonProps, "aria-label">, ButtonLook, RefAttributes<HTMLButtonElement> {
  href?: undefined;
}

interface GoProps extends Omit<RACLinkProps, "aria-label" | "href">, ButtonLook, RefAttributes<HTMLAnchorElement> {
  /** Where it goes. Makes it a real link, which can't be `isPending`. */
  href: string;
}

export type ButtonProps = (PressProps | GoProps) & ButtonLabel;

/**
 * Does something with `onPress`, or goes to a page with `href`. Icons go in the children;
 * for an icon alone add `isIconOnly`. `isPending` shows a spinner and blocks presses.
 * Inside a sentence use `Link`.
 *
 * @example
 * <Button variant="outline" onPress={() => console.log("saved")}>Save</Button>
 *
 * @example
 * <Button variant="outline" tone="danger" onPress={() => console.log("removed")}>Remove</Button>
 *
 * @example
 * <Button href="/henge/budgeting">Open budget</Button>
 *
 * @example
 * <Button isIconOnly aria-label="Close" variant="ghost">✕</Button>
 */
export function Button({ variant = "solid", tone = "neutral", size = "md", isIconOnly, ...props }: ButtonProps) {
  const look = {
    // Both forms take a string or a function; the types just can't say so together.
    className: composeRenderProps(props.className as string, (cls) => cx("ct-button", cls)),
    "data-variant": variant,
    "data-tone": tone,
    "data-size": size,
    "data-icon-only": isIconOnly || undefined,
  };
  if (props.href !== undefined) return <RACLink {...props} {...look} />;
  const { href: _, children, ...rest } = props;
  return (
    <RACButton {...rest} {...look}>
      {composeRenderProps(children, (content, { isPending }) =>
        isPending ? (
          <>
            <Spinner size="sm" />
            {!isIconOnly && <span className="ct-button__pending">{content}</span>}
          </>
        ) : (
          content
        ),
      )}
    </RACButton>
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
