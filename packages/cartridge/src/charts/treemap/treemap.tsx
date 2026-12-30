import { ChartShell, type ChartElementProps } from "../chart-shell/chart-shell";
import { known } from "../_utils/known";
import { squarify } from "../_utils/squarify";
import { useStrings } from "../../provider/ui-provider";

export interface TreemapItem {
  label: string;
  /** Sets the area. Zero and negative values are left out. */
  value: number;
  /** A fraction, such as 0.12 for +12%. Sets the colour. Null when unknown. */
  change?: number | null;
}

export interface TreemapProps extends ChartElementProps {
  /** What to draw */
  data: TreemapItem[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** In pixels. The width follows the space there is. */
  height?: number;
  /** Turns a value into words, such as "$2,140" */
  formatValue?: (v: number) => string;
  /** The change that gets the strongest colour */
  changeLimit?: number;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

const NO_MARGIN = { top: 0, right: 0, bottom: 0, left: 0 };
const GAP = 3;

const formatChange = (c: number) =>
  `${c < 0 ? "−" : "+"}${Math.abs(c * 100).toFixed(1)}%`;

/** Tints stay light enough for text in the normal foreground colour. */
function tint(change: number | null | undefined, limit: number): string {
  if (change == null) return "var(--ct-chart-muted)";
  const strength = Math.round(
    12 + (limit > 0 ? Math.min(1, Math.abs(change) / limit) : 1) * 33,
  );
  return `color-mix(in oklab, var(${change < 0 ? "--ct-delta-bad" : "--ct-delta-good"}) ${strength}%, var(--ct-surface))`;
}

/**
 * Many parts of a whole at once: area is size, colour is change. Suits holdings. For up to
 * eight parts without a change use `DonutChart`.
 *
 * @example
 * <Treemap
 *   aria-label="Holdings"
 *   data={[{ label: "VTI", value: 42000, change: 0.18 }, { label: "BND", value: 12000, change: -0.03 }]}
 *   formatValue={(v) => `$${v}`}
 * />
 */
export function Treemap({
  data,
  height = 280,
  "aria-label": label,
  isSensitive,
  formatValue = String,
  changeLimit = 0.25,
  ...props
}: TreemapProps) {
  const strings = useStrings();
  const items = data
    .map((d) => ({ ...d, value: known(d.value) ?? 0, change: known(d.change) }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = items.reduce((s, d) => s + d.value, 0);
  const layout = (width: number) =>
    squarify(
      items.map((d) => d.value),
      width,
      height,
    );

  return (
    <ChartShell
      {...props}
      isSensitive={isSensitive}
      aria-label={label}
      height={height}
      margin={NO_MARGIN}
      count={items.length}
      readout={(i) => {
        const d = items[i]!;
        return {
          title: d.label,
          rows: [
            { label: strings.valueLabel, value: formatValue(d.value) },
            {
              label: strings.shareLabel,
              value: `${((d.value / total) * 100).toFixed(1)}%`,
            },
            ...(d.change == null
              ? []
              : [{ label: strings.differenceLabel, value: formatChange(d.change) }]),
          ],
        };
      }}
      anchor={(i, { width }) => {
        const t = layout(width).find((tile) => tile.index === i);
        return t ? { x: t.x + t.width / 2, y: t.y + t.height / 2 } : { x: 0, y: 0 };
      }}
    >
      {({ width, active, setActive }) =>
        layout(width).map((t) => {
          const d = items[t.index]!;
          const w = Math.max(0, t.width - GAP);
          const h = Math.max(0, t.height - GAP);
          return (
            <g
              key={t.index}
              transform={`translate(${t.x},${t.y})`}
              onMouseEnter={() => setActive(t.index)}
            >
              <rect
                width={w}
                height={h}
                rx={6}
                fill={tint(d.change, changeLimit)}
                className="ct-treemap-tile"
                data-active={active === t.index ? "" : undefined}
              />
              {w > 52 && h > 26 && (
                <foreignObject width={w} height={h} className="ct-treemap-overlay">
                  <div className="ct-treemap-text">
                    <span className="ct-treemap-text__label">{d.label}</span>
                    {h > 44 && (
                      <span className="ct-treemap-text__detail">
                        {d.change == null ? formatValue(d.value) : formatChange(d.change)}
                      </span>
                    )}
                  </div>
                </foreignObject>
              )}
            </g>
          );
        })
      }
    </ChartShell>
  );
}
