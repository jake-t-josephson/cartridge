import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";
import type { Size, Tone } from "../../vocabulary";

export interface BadgeProps extends ComponentProps<"span"> {
  /** What the status means. Keep `success` for good news. */
  tone?: Tone;
  size?: Extract<Size, "sm" | "md">;
}

/**
 * A short status, such as "Overdue" or "3 new". Not pressable. For labels people pick
 * or remove, use `Tag`; for a sentence, use `Alert`.
 *
 * @example
 * <Badge tone="warning">Due soon</Badge>
 */
export function Badge({
  tone = "neutral",
  size = "md",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={cx("ct-badge", className)}
      data-tone={tone}
      data-size={size}
    />
  );
}
