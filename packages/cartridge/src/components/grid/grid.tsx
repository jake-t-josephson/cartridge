import type { ComponentProps, CSSProperties } from "react";
import { cx } from "../../utils/cx";
import type { Space } from "../../vocabulary";

export interface GridProps extends ComponentProps<"div"> {
  /** How many equal columns, or a wide and a narrow one. Fewer when there is no room. */
  columns?: 2 | 3 | 4 | 5 | 6 | "main-side" | "side-main";
  /** Space between the children */
  gap?: Space;
  /** Makes everything in a row as tall as the tallest */
  isStretched?: boolean;
}

/**
 * Columns that turn into fewer columns, then one, on a narrow screen. For a single row or
 * column use `Stack`. `side-main` keeps the side in view, for a list beside what you pick from it.
 *
 * @example
 * <Grid columns={3}>
 *   <Card>Spent</Card>
 *   <Card>Left</Card>
 *   <Card>Saved</Card>
 * </Grid>
 *
 * @example
 * <Grid columns="main-side">
 *   <Card>Chart</Card>
 *   <Card>Accounts</Card>
 * </Grid>
 */
export function Grid({
  columns = 2,
  gap = "md",
  isStretched,
  className,
  style,
  ...props
}: GridProps) {
  return (
    <div
      {...props}
      className={cx("ct-grid", className)}
      data-columns={columns}
      data-gap={gap}
      data-stretched={isStretched || undefined}
      style={{ "--ct-columns": columns, ...style } as CSSProperties}
    />
  );
}
