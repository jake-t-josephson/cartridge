import type { ReactNode } from "react";
import { Sparkline, type SparklineProps } from "../sparkline/sparkline";

export type DeltaDirection = "up" | "down" | "flat";

export interface StatTileProps<D = never> {
  label: string;
  value: ReactNode;
  delta?: string;
  deltaDirection?: DeltaDirection;
  sparkline?: D extends never ? never : SparklineProps<D>;
  className?: string;
}

export function StatTile<D>({
  label,
  value,
  delta,
  deltaDirection = "flat",
  sparkline,
  className,
}: StatTileProps<D>) {
  return (
    <div
      className={["ct-stat-tile", className].filter(Boolean).join(" ")}
      data-delta={deltaDirection}
    >
      <div className="ct-stat-tile__header">
        <span className="ct-stat-tile__label">{label}</span>
        {delta && (
          <span className="ct-stat-tile__delta">
            {deltaDirection === "up" ? "▲" : deltaDirection === "down" ? "▼" : "●"} {delta}
          </span>
        )}
      </div>
      <div className="ct-stat-tile__value">{value}</div>
      {sparkline && (
        <div className="ct-stat-tile__sparkline">
          <Sparkline {...(sparkline as SparklineProps<D>)} />
        </div>
      )}
    </div>
  );
}
