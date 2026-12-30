import { useEffect, useRef, useState, type ComponentProps } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "../../utils/cx";
import { Button } from "../button";

export interface PaginationProps extends Omit<
  ComponentProps<"nav">,
  "onChange" | "defaultValue"
> {
  /** The current page, counting from 1 */
  value?: number;
  /** The first page shown, when you don't hold `value` yourself */
  defaultValue?: number;
  /** Gets the page to show */
  onChange?: (value: number) => void;
  /** Names the button that goes back one page */
  previousLabel?: string;
  /** Names the button that goes on one page */
  nextLabel?: string;
  /** Names the button of a page for screen readers, such as "Page 3" */
  formatPage?: (page: number) => string;
  /** How many pages there are */
  totalPages: number;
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
 * Moves through numbered pages of results. For a list that grows as people scroll, give
 * `GridList` an `onLoadMore` instead.
 *
 * @example
 * <Pagination defaultValue={3} totalPages={12} onChange={(page) => console.log(page)} />
 */
export function Pagination({
  value,
  defaultValue = 1,
  totalPages,
  onChange,
  maxPages = 7,
  previousLabel = "Previous page",
  nextLabel = "Next page",
  formatPage = (page) => `Page ${page}`,
  className,
  ...props
}: PaginationProps) {
  const [ownPage, setOwnPage] = useState(defaultValue);
  const page = Math.max(1, Math.min(value ?? ownPage, totalPages));
  const current = useRef<HTMLButtonElement>(null);
  const isAtEnd = useRef(false);
  useEffect(() => {
    const active = document.activeElement;
    const isLost = active === document.body || active?.matches(":disabled");
    if (isAtEnd.current && isLost) current.current?.focus();
    isAtEnd.current = false;
  }, [page]);
  const goTo = (next: number) => {
    isAtEnd.current = next === 1 || next === totalPages;
    setOwnPage(next);
    onChange?.(next);
  };
  return (
    <nav aria-label="Pagination" {...props} className={cx("ct-pagination", className)}>
      <Button
        variant="outline"
        isIconOnly
        aria-label={previousLabel}
        isDisabled={page <= 1}
        onPress={() => {
          goTo(page - 1);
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
            ref={p === page ? current : undefined}
            aria-label={formatPage(p)}
            aria-current={p === page ? "page" : undefined}
            onPress={() => {
              goTo(p);
            }}
          >
            {p}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        isIconOnly
        aria-label={nextLabel}
        isDisabled={page >= totalPages}
        onPress={() => {
          goTo(page + 1);
        }}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </Button>
    </nav>
  );
}
