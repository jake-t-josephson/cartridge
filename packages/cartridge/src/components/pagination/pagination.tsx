import type { ComponentProps } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "../../utils/cx";
import { Button } from "../button";

export interface PaginationProps extends Omit<ComponentProps<"nav">, "onChange"> {
  /** The current page, counting from 1 */
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  /** Most page numbers to show at once, at least 5 */
  maxPages?: number;
}

/** The first, the last and a run around the current page. Null marks a gap. */
export function pageRange(
  page: number,
  totalPages: number,
  maxPages: number,
): (number | null)[] {
  const max = Math.max(5, maxPages);
  if (totalPages <= max) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const run = max - 2;
  const start = Math.min(Math.max(2, page - Math.floor(run / 2)), totalPages - run);
  return [
    1,
    ...(start > 2 ? [null] : []),
    ...Array.from({ length: run }, (_, i) => start + i),
    ...(start + run < totalPages ? [null] : []),
    totalPages,
  ];
}

/**
 * Moves through numbered pages of results. You hold `page` and update it in `onChange`.
 *
 * @example
 * <Pagination page={3} totalPages={12} onChange={(page) => console.log(page)} />
 */
export function Pagination({
  page,
  totalPages,
  onChange,
  maxPages = 7,
  className,
  ...props
}: PaginationProps) {
  return (
    <nav aria-label="Pagination" {...props} className={cx("ct-pagination", className)}>
      <Button
        variant="outline"
        isIconOnly
        aria-label="Previous page"
        isDisabled={page <= 1}
        onPress={() => {
          onChange(page - 1);
        }}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </Button>
      {pageRange(page, totalPages, maxPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className="ct-pagination__ellipsis" aria-hidden="true">
            …
          </span>
        ) : (
          <Button
            key={p}
            isIconOnly
            variant={p === page ? "solid" : "outline"}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
            onPress={() => {
              onChange(p);
            }}
          >
            {p}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        isIconOnly
        aria-label="Next page"
        isDisabled={page >= totalPages}
        onPress={() => {
          onChange(page + 1);
        }}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </Button>
    </nav>
  );
}
