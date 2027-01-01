import { Button, type ButtonProps } from "react-aria-components";
import { Children, type ComponentProps, type ReactNode } from "react";
import { cx } from "../../utils/cx";
import type { Size, Tone } from "../../vocabulary";

interface Look extends Omit<ComponentProps<"span">, "onClick"> {
  /** What the status means. Keep `success` for good news. */
  tone?: Tone;
  /** `sm` fits in a line of small text */
  size?: Extract<Size, "sm" | "md">;
}

interface PlainProps {
  /** Makes it a button, for a value people change in place. Put it in a `MenuTrigger`. */
  isPressable?: false;
  isEmpty?: undefined;
  onPress?: undefined;
}

interface PressableProps {
  isPressable: true;
  /** With `isPressable`, when nothing is filled in yet: quiet until you point at it, for tables and lists of facts. Say "None" or "–" in it. */
  isEmpty?: boolean;
  /** With `isPressable`, when it does something other than open a menu */
  onPress?: ButtonProps["onPress"];
}

export type BadgeProps = Look & (PlainProps | PressableProps);

const isOnlyWords = (children: ReactNode) =>
  Children.toArray(children).every((child) => typeof child !== "object");

/**
 * A short status, such as "Overdue" or "3 new". With `isPressable` it opens a `Menu` to
 * change the value it shows. For labels people pick or remove, use `Tag`; for a
 * sentence, use `Alert`; for an action, use `Button`.
 *
 * @example
 * <Badge tone="warning">Due soon</Badge>
 *
 * @example
 * <MenuTrigger>
 *   <Badge isPressable aria-label="Category: Food">Food</Badge>
 *   <Menu searchLabel="Change category">
 *     <MenuItem id="food">Food</MenuItem>
 *     <MenuItem id="travel">Travel</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function Badge({
  tone = "neutral",
  size = "md",
  isPressable,
  isEmpty,
  onPress,
  className,
  children,
  ...props
}: BadgeProps) {
  const look = {
    className: cx("ct-badge", className),
    "data-tone": tone,
    "data-size": size,
    "data-empty": isEmpty || undefined,
  };
  return isPressable ? (
    <Button {...(props as ButtonProps)} {...look} onPress={onPress} data-pressable>
      {isOnlyWords(children) ? (
        <span className="ct-badge__text">{children}</span>
      ) : (
        children
      )}
    </Button>
  ) : (
    <span {...props} {...look}>
      {children}
    </span>
  );
}
