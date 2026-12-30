import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";
import { hasContent } from "../../utils/has-content";

export interface HeadingProps {
  /** The heading. On a `Page` it is also the name of the page. */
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
  isTitleHidden,
}: HeadingProps & { level: "page" | "section" | "card"; isTitleHidden?: boolean }) {
  const [hasTitle, hasDescription] = [hasContent(title), hasContent(description)];
  if (!hasTitle && !hasDescription && !actions) return null;
  const Heading = level === "page" ? "h1" : "h2";
  return (
    <header
      className="ct-heading"
      data-level={level}
      data-title-hidden={isTitleHidden || undefined}
    >
      <div className="ct-heading__text">
        {hasTitle && <Heading className="ct-heading__title">{title}</Heading>}
        {hasDescription && <div className="ct-heading__description">{description}</div>}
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
