import type { ReactNode, HTMLAttributes } from "react";
import { cx } from "../../utils/cx";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Renders the N64-stripe accent bar at the top (hidden in calm intensity) */
  stripe?: boolean;
  /** Stack children vertically with standard gap */
  padded?: boolean;
}

export function Card({ stripe = false, padded = true, className, children, ...props }: CardProps) {
  const cls = cx("ct-card", className);
  return (
    <div {...props} className={cls} data-padded={padded || undefined}>
      {stripe && <Stripe />}
      {children}
    </div>
  );
}

// ── Stripe ────────────────────────────────────────────────────────────────────

export function Stripe({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const cls = cx("ct-stripe", className);
  return <div {...props} className={cls} data-stripe aria-hidden="true" />;
}
