import { useState, type ComponentProps } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";

export interface AvatarProps extends ComponentProps<"div"> {
  /** Address of the picture. Without one it shows `fallback`. */
  src?: string;
  /** Who it is. Leave empty when the name is written beside it. */
  alt?: string;
  /** Name to take initials from when there is no picture. Defaults to `alt`. */
  fallback?: string;
  /** Also `xs` and `xl`, which only Avatar has */
  size?: "xs" | Size | "xl";
}

/**
 * A person or household as a picture, or initials when there is none.
 *
 * @example
 * <Avatar alt="Sam Lee" src="/avatars/sam.png" size="lg" />
 */
export function Avatar({
  src,
  alt = "",
  fallback,
  size = "md",
  className,
  ...props
}: AvatarProps) {
  const [failed, setFailed] = useState<string>();

  const initials =
    (fallback ?? alt)
      .split(" ")
      .flatMap((word) => [...word].slice(0, 1))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  const showImg = src && src !== failed;

  return (
    <div
      {...(!showImg && alt && { role: "img", "aria-label": alt })}
      {...props}
      className={cx("ct-avatar", className)}
      data-size={size}
    >
      {showImg ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(src)}
          className="ct-avatar__img"
        />
      ) : (
        <span className="ct-avatar__fallback" aria-hidden="true">
          {initials}
        </span>
      )}
    </div>
  );
}
