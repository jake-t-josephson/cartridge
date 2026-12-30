import type { ComponentProps, CSSProperties } from "react";
import { cx } from "../../utils/cx";
import type { Size, Tone } from "../../vocabulary";

export interface TextProps extends ComponentProps<"p"> {
  /** How big it is */
  size?: Size | "xs" | "xl";
  /** What it means. Say it in words too. */
  tone?: Tone;
  /** Bold, for the words that matter most */
  isStrong?: boolean;
  /** For details that matter less */
  isMuted?: boolean;
  /** Digits of equal width, so amounts line up in a column */
  isNumeric?: boolean;
  /** Equal-width letters, for something to copy or type, such as an invite code */
  isCode?: boolean;
  /** One line, with … when it doesn't fit */
  isTruncated?: boolean;
  /** The most lines, with … at the end when there is more, such as for a preview */
  maxLines?: number;
  /** Keeps the line breaks people typed, such as in a comment */
  isMultiline?: boolean;
  /** Inside a sentence or beside other text, instead of a paragraph of its own */
  isInline?: boolean;
  /** Blurred while `UIProvider` has `isPrivate`, such as an amount */
  isSensitive?: boolean;
}

/**
 * Words on a page. Use it instead of styling a `p` or `span`. Headings come from `Page`,
 * `Section` and `Card`; a headline number is a `Stat`.
 *
 * @example
 * <Text isMuted size="sm">Synced 3 days ago</Text>
 *
 * @example
 * <Text isStrong isNumeric tone="success">+$2,400.00</Text>
 *
 * @example
 * <Text isMuted size="sm" maxLines={2}>What this episode is about, in a few sentences.</Text>
 */
export function Text({
  size = "md",
  tone = "neutral",
  isStrong,
  isMuted,
  isNumeric,
  isCode,
  isTruncated,
  maxLines,
  isMultiline,
  isInline,
  isSensitive,
  className,
  style,
  ...props
}: TextProps) {
  const look = {
    className: cx("ct-text", className),
    "data-sensitive": isSensitive || undefined,
    "data-size": size,
    "data-tone": tone,
    "data-strong": isStrong || undefined,
    "data-muted": isMuted || undefined,
    "data-numeric": isNumeric || undefined,
    "data-code": isCode || undefined,
    "data-truncated": isTruncated || undefined,
    "data-multiline": isMultiline || undefined,
    "data-clamped": maxLines ? "" : undefined,
    style: maxLines ? ({ ...style, "--ct-max-lines": maxLines } as CSSProperties) : style,
  };
  return isInline ? (
    <span {...(props as ComponentProps<"span">)} {...look} />
  ) : (
    <p {...props} {...look} />
  );
}
