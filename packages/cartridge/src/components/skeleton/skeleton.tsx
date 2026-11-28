import type { CSSProperties } from "react";
import { cx } from "../../utils/cx";

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  radius?: string;
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({ width, height, radius, className, style }: SkeletonProps) {
  return (
    <div
      className={cx("ct-skeleton", className)}
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
      role="presentation"
    />
  );
}
