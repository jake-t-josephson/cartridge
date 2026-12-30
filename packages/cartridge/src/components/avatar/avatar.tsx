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
  const [imgError, setImgError] = useState(false);

  const initials =
    (fallback ?? alt)
      .split(" ")
      .map((w) => w[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  const showImg = src && !imgError;

  return (
    <div
      {...props}
      className={cx("ct-avatar", className)}
      data-size={size}
      role={!showImg && alt ? "img" : undefined}
      aria-label={!showImg && alt ? alt : undefined}
    >
      {showImg ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImgError(true)}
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
