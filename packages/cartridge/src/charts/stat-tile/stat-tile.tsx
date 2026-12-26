import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";
import type { Tone } from "../../vocabulary";
import { Sparkline, type SparklineProps } from "../sparkline/sparkline";

export interface StatTileProps<D> extends Omit<ComponentProps<"div">, "children"> {
  label: string;
  value: ReactNode;
  /** The change, such as "+12% this month" */
  delta?: string;
  /** Which way it moved. Draws the arrow. */
  direction?: "up" | "down" | "flat";
  /** Whether that is good. More spending is `up` and `danger`. */
  tone?: Tone;
  sparkline?: Omit<SparklineProps<D>, "label">;
}

const ARROWS = { up: "▲", down: "▼", flat: "●" };

/**
 * One headline number with how it changed. Direction and tone are separate, because up is
 * not always good.
 *
 * @example
 * <StatTile label="Spending" value="$4,120" delta="+12%" direction="up" tone="danger" />
 */
export function StatTile<D>({ label, value, delta, direction, tone = "neutral", sparkline, className, ...props }: StatTileProps<D>) {
  return (
    <div {...props} className={cx("ct-stat-tile", className)} data-tone={tone}>
      <span className="ct-stat-tile__label">{label}</span>
      <span className="ct-stat-tile__value">{value}</span>
      {(delta || sparkline) && (
        <div className="ct-stat-tile__footer">
          {delta && (
            <span className="ct-stat-tile__delta">
              {direction && <span aria-hidden="true">{ARROWS[direction]}</span>} {delta}
            </span>
          )}
          {sparkline && (
            <div className="ct-stat-tile__sparkline">
              <Sparkline {...sparkline} label={`${label} trend`} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
