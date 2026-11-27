import type { ReactNode } from "react";

export interface PaginationProps {
  /** Current page (1-indexed) */
  page: number;
  /** Total number of pages */
  totalPages: number;
  onChange: (page: number) => void;
  /** Max page buttons to show (excluding prev/next). Defaults to 7. */
  siblings?: number;
  "aria-label"?: string;
}

function getPageRange(page: number, totalPages: number, siblings: number): (number | "…")[] {
  const delta = Math.floor(siblings / 2);
  const left = Math.max(2, page - delta);
  const right = Math.min(totalPages - 1, page + delta);
  const range: (number | "…")[] = [1];

  if (left > 2) range.push("…");
  for (let i = left; i <= right; i++) range.push(i);
  if (right < totalPages - 1) range.push("…");
  if (totalPages > 1) range.push(totalPages);

  return range;
}

export function Pagination({
  page,
  totalPages,
  onChange,
  siblings = 7,
  "aria-label": ariaLabel = "Pagination",
}: PaginationProps) {
  const pages = getPageRange(page, totalPages, siblings);

  return (
    <nav className="ct-pagination" aria-label={ariaLabel}>
      <PaginationButton
        onClick={() => onChange(page - 1)}
        isDisabled={page <= 1}
        aria-label="Previous page"
      >
        ←
      </PaginationButton>

      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`ellipsis-${i}`} className="ct-pagination__ellipsis" aria-hidden="true">
            …
          </span>
        ) : (
          <PaginationButton
            key={p}
            onClick={() => onChange(p)}
            isCurrent={p === page}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </PaginationButton>
        ),
      )}

      <PaginationButton
        onClick={() => onChange(page + 1)}
        isDisabled={page >= totalPages}
        aria-label="Next page"
      >
        →
      </PaginationButton>
    </nav>
  );
}

interface PaginationButtonProps {
  children: ReactNode;
  onClick?: () => void;
  isDisabled?: boolean;
  isCurrent?: boolean;
  "aria-label"?: string;
  "aria-current"?: "page" | undefined;
}

function PaginationButton({
  children,
  onClick,
  isDisabled,
  isCurrent,
  ...rest
}: PaginationButtonProps) {
  return (
    <button
      {...rest}
      className="ct-pagination__btn"
      onClick={onClick}
      disabled={isDisabled}
      data-current={isCurrent || undefined}
    >
      {children}
    </button>
  );
}
