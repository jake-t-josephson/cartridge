import { useId, type ReactNode, type CSSProperties } from "react";
import { type Margin, DEFAULT_MARGIN, innerDims } from "../_utils/margin";
import { useChartSize } from "../_utils/use-chart-size";

export interface ChartFrameRenderProps {
  width: number;
  height: number;
  innerWidth: number;
  innerHeight: number;
  margin: Margin;
}

export interface ChartFrameProps {
  /** Fixed height in px. Width is always 100% of the container. */
  height: number;
  margin?: Partial<Margin>;
  label?: string;
  className?: string;
  style?: CSSProperties;
  children: (props: ChartFrameRenderProps) => ReactNode;
  /** HTML drawn over the SVG, such as a tooltip */
  overlay?: (props: ChartFrameRenderProps) => ReactNode;
}

/** Responsive SVG container. Measures its wrapper div and passes dimensions to children. */
export function ChartFrame({
  height,
  margin: marginOverride,
  label,
  className,
  style,
  children,
  overlay,
}: ChartFrameProps) {
  const id = useId();
  const { size, containerRef } = useChartSize();
  const margin = { ...DEFAULT_MARGIN, ...marginOverride };
  const { innerWidth, innerHeight } = innerDims(size.width, height, margin);
  const frame = { width: size.width, height, innerWidth, innerHeight, margin };

  return (
    <div
      ref={containerRef}
      className={["ct-chart-frame", className].filter(Boolean).join(" ")}
      style={{ ...style, height }}
    >
      {size.width > 0 && (
        <svg
          width={size.width}
          height={height}
          role="img"
          aria-labelledby={label ? `${id}-label` : undefined}
          className="ct-chart-frame__svg"
        >
          {label && <title id={`${id}-label`}>{label}</title>}
          {children(frame)}
        </svg>
      )}
      {size.width > 0 && overlay?.(frame)}
    </div>
  );
}
