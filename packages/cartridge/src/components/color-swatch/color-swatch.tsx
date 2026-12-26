import type { ComponentProps, CSSProperties } from "react";
import { cx } from "../../utils/cx";

export interface ColorSwatchProps extends ComponentProps<"span"> {
  /** The colour someone picked, as hex */
  value: string;
}

/**
 * Shows a colour someone picked, beside its name. To pick one use `ColorSwatchPicker`; for
 * a status use `Badge`.
 *
 * @example
 * <Stack orientation="horizontal" gap="sm" align="center">
 *   <ColorSwatch value="#059669" />
 *   <Text>Groceries</Text>
 * </Stack>
 */
export function ColorSwatch({ value, className, style, ...props }: ColorSwatchProps) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={cx("ct-color-swatch", className)}
      style={{ "--ct-swatch": value, ...style } as CSSProperties}
    />
  );
}
