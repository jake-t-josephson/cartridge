import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Link } from "react-aria-components";
import { cx } from "../../utils/cx";
import { chartColor } from "../_utils/chart-colors";
import { known } from "../_utils/known";
import { useStrings } from "../../provider/ui-provider";

export interface BarListItem {
  label: string;
  value: number;
  /** A limit to compare with, drawn as a tick. The part over it is striped. */
  target?: number;
  /** This row's own colour, to match it with a chart */
  color?: string;
  /** A small picture before the label */
  picture?: ReactNode;
  /** Makes the row a link */
  href?: string;
}

export interface BarListProps extends Omit<ComponentProps<"ul">, "children"> {
  /** What to draw */
  data: BarListItem[];
  /** Names the chart for screen readers */
  "aria-label": string;
  /** A chart colour, such as `var(--ct-chart-2)` */
  color?: string;
  /** Turns a value into words, such as "$2,140" */
  formatValue?: (v: number) => string;
  /** Text after the value, such as a share. Targets are described for you. */
  formatDetail?: (item: BarListItem) => string;
  /** The value of a full-width bar. Defaults to the biggest value or target. */
  maxValue?: number;
  /** Puts the bar behind the label, for rows with their own `color` and `picture`. Leaves out targets. */
  isFilled?: boolean;
  /** Blurs the amounts while `UIProvider` has `isPrivate` */
  isSensitive?: boolean;
}

/**
 * A ranked list with a bar per row, for long names or comparing each row with its own
 * limit. For one amount against one limit use `Meter`.
 *
 * @example
 * <BarList
 *   aria-label="Budgets"
 *   data={[{ label: "Food", value: 940, target: 800 }, { label: "Travel", value: 120, target: 300 }]}
 *   formatValue={(v) => `$${v}`}
 * />
 *
 * @example
 * <BarList
 *   isFilled
 *   aria-label="Biggest categories"
 *   data={[
 *     { label: "Home", value: 1900, color: "var(--ct-chart-3)", href: "#home" },
 *     { label: "Food", value: 640, color: "var(--ct-chart-2)", href: "#food" },
 *   ]}
 *   formatValue={(v) => `$${v}`}
 * />
 */
export function BarList({
  data,
  "aria-label": label,
  isSensitive,
  color = chartColor(0),
  formatValue = String,
  formatDetail,
  maxValue,
  isFilled = false,
  className,
  style,
  ...props
}: BarListProps) {
  const strings = useStrings();
  const full =
    maxValue ??
    Math.max(0, ...data.flatMap((d) => [known(d.value) ?? 0, known(d.target) ?? 0]));
  const pct = (v: number) =>
    `${full > 0 ? Math.min(100, Math.max(0, (v / full) * 100)) : 0}%`;

  return (
    <ul
      {...props}
      className={cx("ct-bar-list", className)}
      data-filled={isFilled || undefined}
      data-sensitive={isSensitive || undefined}
      aria-label={label}
      style={{ ...style, "--ct-swatch": color } as CSSProperties}
    >
      {data.map((d, i) => {
        const value = known(d.value);
        const target = isFilled ? null : known(d.target);
        const over = target === null ? 0 : (value ?? 0) - target;
        const text =
          target !== null
            ? `${strings.ofLabel} ${formatValue(target)}${over > 0 ? `, ${formatValue(over)} ${strings.overLabel}` : ""}`
            : formatDetail?.(d);
        return (
          <li
            key={i}
            className="ct-bar-list__row"
            style={d.color ? ({ "--ct-swatch": d.color } as CSSProperties) : undefined}
          >
            <span className="ct-bar-list__label">
              {isFilled && <span className="ct-bar-list__dot" aria-hidden="true" />}
              {d.picture}
              {d.href ? (
                <Link href={d.href} className="ct-bar-list__link">
                  {d.label}
                </Link>
              ) : (
                <span className="ct-bar-list__name">{d.label}</span>
              )}
            </span>
            <span className="ct-bar-list__text">
              <span className="ct-bar-list__value">
                {value === null ? "—" : formatValue(value)}
              </span>{" "}
              {text}
            </span>
            <span
              className="ct-bar-list__track"
              aria-hidden="true"
              style={
                {
                  "--ct-fill": pct(over > 0 ? target! : (value ?? 0)),
                  "--ct-over": pct(Math.max(0, over)),
                  "--ct-target": pct(target ?? 0),
                } as CSSProperties
              }
            >
              <span className="ct-bar-list__fill" />
              {over > 0 && <span className="ct-bar-list__over" />}
              {target !== null && <span className="ct-bar-list__target" />}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
