import type { ReactNode, CSSProperties } from "react";

export interface ScrollAreaProps {
  children: ReactNode;
  orientation?: "vertical" | "horizontal" | "both";
  maxHeight?: string | number;
  maxWidth?: string | number;
  className?: string;
  style?: CSSProperties;
}

export function ScrollArea({
  children,
  orientation = "vertical",
  maxHeight,
  maxWidth,
  className,
  style,
}: ScrollAreaProps) {
  return (
    <div
      className={["ct-scroll-area", className].filter(Boolean).join(" ")}
      data-orientation={orientation}
      style={{ maxHeight, maxWidth, ...style }}
    >
      {children}
    </div>
  );
}
