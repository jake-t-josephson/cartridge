import { useState } from "react";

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

  return (
    <div
      className={["ct-avatar", className].filter(Boolean).join(" ")}
      data-size={size}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
    >
      {src && !imgError ? (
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
