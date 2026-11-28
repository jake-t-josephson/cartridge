import { useState } from "react";
import { cx } from "../../utils/cx";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface AvatarProps {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({ src, alt = "", fallback, size = "md", className }: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = (fallback ?? alt)
    .split(" ")
    .map((w) => w[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

  const showImg = src && !imgError;

  return (
    <div
      className={cx("ct-avatar", className)}
      data-size={size}
      /* When showing initials (no img), expose the label on the wrapper */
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
