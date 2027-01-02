import {
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ChartFrame, type ChartFrameRenderProps } from "../chart-frame/chart-frame";
import type { Margin } from "../_utils/margin";
import { cx } from "../../utils/cx";
import { useStrings } from "../../provider/ui-provider";

/** What every chart passes on to its outer element. Internal: charts extend it. */
export type ChartElementProps = Omit<ComponentProps<"div">, "children" | "onSelect">;

export interface LegendItem {
  label: string;
  color: string;
  isDashed?: boolean;
}

export interface ReadoutRow {
  label: string;
  value: string;
  color?: string;
}

export interface Readout {
  title: string;
  rows: ReadoutRow[];
}

export interface ChartShellRenderProps extends ChartFrameRenderProps {
  /** Index being read, or null */
  active: number | null;
  setActive: (index: number | null) => void;
  /** Handlers for the shape people point at or drag across, given px from its left and top edge */
  track: (indexAt: (left: number, top: number) => number) => TrackHandlers;
}

type PointerHandler = (e: PointerEvent<SVGElement>) => void;

interface TrackHandlers {
  onPointerDown: PointerHandler;
  onPointerMove: PointerHandler;
  onPointerUp: PointerHandler;
  onPointerCancel: PointerHandler;
}

interface ChartShellProps extends ChartElementProps {
  "aria-label": string;
  isSensitive?: boolean;
  /** In pixels. The width follows the space there is. */
  height: number;
  margin?: Partial<Margin>;
  /** How many positions the arrow keys step through */
  count: number;
  legend?: LegendItem[];
  readout: (index: number) => Readout;
  /** Where the readout points, in px inside the plot area */
  anchor: (index: number, frame: ChartFrameRenderProps) => { x: number; y: number };
  /** HTML over the chart while nothing is being read */
  overlay?: (frame: ChartFrameRenderProps) => ReactNode;
  /** HTML over the chart that stays while something is being read, such as a button */
  controls?: (frame: ChartFrameRenderProps) => ReactNode;
  /** Click, Enter or Space on a position */
  onSelect?: (index: number) => void;
  children: (props: ChartShellRenderProps) => ReactNode;
}

/**
 * Shared by the interactive charts: frame, legend and a readout that follows the
 * pointer or the arrow keys. Internal, so not exported from the package.
 */
export function ChartShell({
  "aria-label": label,
  isSensitive,
  height,
  margin,
  count,
  legend,
  readout,
  anchor,
  overlay,
  controls,
  onSelect,
  children,
  className,
  onKeyDown,
  onBlur,
  onPointerLeave,
  ...props
}: ChartShellProps) {
  const strings = useStrings();
  const [position, setActive] = useState<number | null>(null);
  const active = position !== null && position < count ? position : null;

  function track(
    width: number,
    indexAt: (left: number, top: number) => number,
  ): TrackHandlers {
    const read: PointerHandler = (e) => {
      const box = e.currentTarget.getBoundingClientRect();
      const drawn = e.currentTarget.ownerSVGElement?.getBoundingClientRect().width;
      const scale = drawn ? drawn / width : 1;
      setActive(
        Math.min(
          count - 1,
          Math.max(
            0,
            indexAt((e.clientX - box.left) / scale, (e.clientY - box.top) / scale),
          ),
        ),
      );
    };
    const lift: PointerHandler = (e) => {
      if (e.pointerType !== "mouse") setActive(null);
    };
    return {
      onPointerDown: read,
      onPointerMove: read,
      onPointerUp: lift,
      onPointerCancel: lift,
    };
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (count === 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const last = count - 1;
    const moves: Record<string, number | null> = {
      ArrowRight: active === null ? 0 : Math.min(last, active + 1),
      ArrowLeft: active === null ? last : Math.max(0, active - 1),
      Home: 0,
      End: last,
      Escape: null,
    };
    if (e.key in moves) {
      if (e.key === "Escape" && active === null) return;
      e.preventDefault();
      e.stopPropagation();
      setActive(moves[e.key] ?? null);
    } else if ((e.key === "Enter" || e.key === " ") && onSelect && active !== null) {
      e.preventDefault();
      onSelect(active);
    }
  }

  return (
    <div
      {...props}
      className={cx("ct-chart", className)}
      data-sensitive={isSensitive || undefined}
      role="group"
      aria-label={count > 0 ? `${label}. ${strings.chartKeysHint}` : label}
      tabIndex={count > 0 ? 0 : undefined}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented) handleKeyDown(e);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        setActive(null);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setActive(null);
      }}
    >
      <ChartFrame
        height={height}
        aria-label={label}
        margin={margin}
        overlay={(frame) => {
          if (count === 0) return null;
          const point = active === null ? null : anchor(active, frame);
          const left = frame.margin.left + (point?.x ?? 0);
          return (
            <>
              {controls?.(frame)}
              {active === null || !point ? (
                overlay?.(frame)
              ) : (
                <ReadoutBox
                  {...readout(active)}
                  x={left}
                  y={frame.margin.top + point.y}
                  flip={left > frame.width / 2}
                />
              )}
            </>
          );
        }}
      >
        {(frame) =>
          frame.innerWidth > 0 && frame.innerHeight > 0 && count > 0
            ? children({
                ...frame,
                active,
                setActive,
                track: (indexAt) => track(frame.width, indexAt),
              })
            : null
        }
      </ChartFrame>
      {legend?.some((item) => item.label) && (
        <Legend items={legend.filter((item) => item.label)} />
      )}
      {active === null && count > 0 && (
        <ul className="ct-visually-hidden">
          {Array.from({ length: count }, (_, i) => (
            <li key={i}>{spoken(readout(i))}</li>
          ))}
        </ul>
      )}
      <div role="status" className="ct-visually-hidden">
        {active !== null && spoken(readout(active))}
      </div>
    </div>
  );
}

function spoken({ title, rows }: Readout) {
  return `${title}: ${rows.map((r) => `${r.label} ${r.value}`.trim()).join(", ")}`;
}

function ReadoutBox({
  title,
  rows,
  x,
  y,
  flip,
}: Readout & { x: number; y: number; flip: boolean }) {
  return (
    <div
      className="ct-chart-tooltip"
      aria-hidden="true"
      data-anchored=""
      data-flip={flip || undefined}
      style={{ "--ct-x": `${x}px`, "--ct-y": `${y}px` } as CSSProperties}
    >
      <div className="ct-chart-tooltip__label">{title}</div>
      {rows.map((r, i) => (
        <div key={i} className="ct-chart-tooltip__row">
          {r.color && (
            <span
              className="ct-chart-tooltip__swatch"
              style={{ "--ct-swatch": r.color } as CSSProperties}
            />
          )}
          {r.label && <span>{r.label}</span>}
          <span className="ct-chart-tooltip__value">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

function Legend({ items }: { items: LegendItem[] }) {
  return (
    <div className="ct-chart-legend">
      {items.map((s, i) => (
        <div key={i} className="ct-chart-legend__item">
          <span
            className="ct-chart-legend__swatch"
            data-dashed={s.isDashed || undefined}
            style={{ "--ct-swatch": s.color } as CSSProperties}
          />
          {s.label}
        </div>
      ))}
    </div>
  );
}
