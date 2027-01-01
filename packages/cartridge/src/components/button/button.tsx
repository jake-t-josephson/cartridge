import {
  Button as RACButton,
  type ButtonProps as RACButtonProps,
  Link as RACLink,
  type LinkProps as RACLinkProps,
  ToggleButton as RACToggleButton,
  type ToggleButtonProps as RACToggleButtonProps,
  composeRenderProps,
} from "react-aria-components";
import { createContext, useContext, type ReactNode, type RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { ActionTone, Size, Variant } from "../../vocabulary";
import { Spinner } from "../spinner";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip";

interface ButtonLook {
  /**
   * `solid` for the one main action, which stands up from the page, `outline` for the rest, which lie flat, `ghost` for quiet ones, `link` inside text
   * @default "solid"
   */
  variant?: Variant;
  /** `danger` when it destroys something. Works with every variant. */
  tone?: ActionTone;
  /**
   * How big it is
   * @default "md"
   */
  size?: Size;
  /** Fills the row it's in, as tall as its content, which starts at the left and can be a `Stack`. For a summary that opens the whole thing, such as what's playing. */
  isGrowing?: boolean;
}

/** What a group sets for the buttons inside it. Overlays clear it for their own buttons. */
export const ButtonLookContext = createContext<Pick<ButtonLook, "variant" | "size">>({});

type ButtonLabel =
  | {
      /** Square, for just an icon people already recognise. Needs an `aria-label`. */
      isIconOnly?: false;
      /** What it does, for screen readers. Required with `isIconOnly`. */
      "aria-label"?: string;
      showTooltip?: undefined;
    }
  | {
      isIconOnly: true;
      "aria-label": string;
      /** With `isIconOnly`, shows the `aria-label` to people who point at it. Turn it on unless everyone knows the icon. */
      showTooltip?: boolean;
    };

interface PressProps
  extends
    Omit<RACButtonProps, "aria-label">,
    ButtonLook,
    RefAttributes<HTMLButtonElement> {
  href?: undefined;
}

interface GoProps
  extends
    Omit<RACLinkProps, "aria-label" | "href">,
    ButtonLook,
    RefAttributes<HTMLAnchorElement> {
  /** Where it goes. Makes it a real link, which can't be `isPending`. */
  href: string;
}

export type ButtonProps = (PressProps | GoProps) & ButtonLabel;

const withTooltip = (button: ReactNode, words?: string) => (
  <TooltipTrigger delay={500}>
    {button}
    <Tooltip>{words}</Tooltip>
  </TooltipTrigger>
);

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
 * <Button isIconOnly showTooltip aria-label="Close" variant="ghost">✕</Button>
 */
export function Button({
  variant,
  tone = "neutral",
  size,
  isIconOnly,
  isGrowing,
  showTooltip,
  ...props
}: ButtonProps) {
  const group = useContext(ButtonLookContext);
  const look = {
    className: composeRenderProps(props.className as string, (cls) =>
      cx("ct-button", cls),
    ),
    "data-variant": variant ?? group.variant ?? "solid",
    "data-tone": tone,
    "data-size": size ?? group.size ?? "md",
    "data-icon-only": isIconOnly || undefined,
    "data-growing": isGrowing || undefined,
  };
  if (props.href !== undefined) {
    const link = <RACLink {...props} {...look} />;
    return showTooltip ? withTooltip(link, props["aria-label"]) : link;
  }
  const { href: _, children, ...rest } = props;
  const button = (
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
  return showTooltip ? withTooltip(button, props["aria-label"]) : button;
}

interface ToggleProps
  extends Omit<RACToggleButtonProps, "aria-label">, RefAttributes<HTMLButtonElement> {
  /**
   * `ghost` in a toolbar
   * @default "outline", or what the group around it uses
   */
  variant?: Extract<Variant, "outline" | "ghost">;
  /**
   * How big it is
   * @default "md"
   */
  size?: Size;
}

export type ToggleButtonProps = ToggleProps & ButtonLabel;

/**
 * Stays pressed until pressed again. Put several in a `ToggleGroup`. For a setting that
 * takes effect at once, use `Switch`.
 *
 * @example
 * <ToggleButton onChange={(isSelected) => console.log(isSelected)}>Show hidden</ToggleButton>
 */
export function ToggleButton({
  variant,
  size,
  isIconOnly,
  showTooltip,
  className,
  ...props
}: ToggleButtonProps) {
  const group = useContext(ButtonLookContext);
  const button = (
    <RACToggleButton
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-button", "ct-button--toggle", cls),
      )}
      data-variant={variant ?? (group.variant === "ghost" ? "ghost" : "outline")}
      data-tone="neutral"
      data-size={size ?? group.size ?? "md"}
      data-icon-only={isIconOnly || undefined}
    />
  );
  return showTooltip ? withTooltip(button, props["aria-label"]) : button;
}
