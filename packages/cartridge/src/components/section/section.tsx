import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface HeadingProps {
  title?: ReactNode;
  /** A line under the title */
  description?: ReactNode;
  /** Buttons or a link, on the right */
  actions?: ReactNode;
}

/** The title row that Page, Section and Card share. */
export function HeadingRow({
  title,
  description,
  actions,
  level,
}: HeadingProps & { level: "page" | "section" | "card" }) {
  if (!title && !description && !actions) return null;
  const Heading = level === "page" ? "h1" : "h2";
  return (
    <header className="ct-heading" data-level={level}>
      <div className="ct-heading__text">
        {title && <Heading className="ct-heading__title">{title}</Heading>}
        {description && <div className="ct-heading__description">{description}</div>}
      </div>
      {actions && <div className="ct-heading__actions">{actions}</div>}
    </header>
  );
}

export interface SectionProps
  extends Omit<ComponentProps<"section">, "title">, HeadingProps {}

/**
 * A titled part of a page or card. For a box around it use `Card title`.
 *
 * @example
 * <Section title="Netflix" description="Every month, around day 28" actions={<Button size="sm" variant="outline">Edit</Button>}>
 *   <Stat label="Next payment" value="$22.99" />
 * </Section>
 */
export function Section({
  title,
  description,
  actions,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section {...props} className={cx("ct-section", className)}>
      <HeadingRow
        title={title}
        description={description}
        actions={actions}
        level="section"
      />
      {children}
    </section>
  );
}
