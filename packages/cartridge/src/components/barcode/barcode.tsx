import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";
import { code128 } from "./code128";
import { useStrings } from "../../provider/ui-provider";

const QUIET = 10;

export interface BarcodeProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What a scanner reads: letters without accents, digits and signs. Drawn as Code 128, and written below. */
  value: string;
  /** What the value is called, written before it, such as "Client ID" */
  valueLabel?: string;
  /** What it is for, for screen readers, such as "Gym pass" */
  "aria-label": string;
}

/**
 * A barcode to hold up to a scanner, such as a gym pass or a loyalty card. Always black on
 * white, in dark mode too, because scanners need that. Give it the whole width.
 *
 * @example
 * <Barcode aria-label="Gym pass" value="123456789" />
 *
 * @example
 * <Barcode aria-label="Gym pass" value="123456789" valueLabel="Client ID" />
 */
export function Barcode({
  value,
  valueLabel,
  "aria-label": label,
  className,
  ...props
}: BarcodeProps) {
  const strings = useStrings();
  const widths = code128(value);
  let x = QUIET;
  let path = "";
  widths?.forEach((width, i) => {
    if (i % 2 === 0) path += `M${x} 0h${width}v1h-${width}z`;
    x += width;
  });
  return (
    <figure
      aria-label={widths ? undefined : label}
      {...props}
      className={cx("ct-barcode", className)}
    >
      {widths && (
        <svg
          className="ct-barcode__bars"
          viewBox={`0 0 ${x + QUIET} 1`}
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          role="img"
          aria-label={`${label} ${strings.barcodeLabel}`}
        >
          <path d={path} />
        </svg>
      )}
      <figcaption className="ct-barcode__value">
        {valueLabel && `${valueLabel}: `}
        {value}
      </figcaption>
    </figure>
  );
}
