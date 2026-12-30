import {
  Collection,
  ListLayout,
  type ListLayoutOptions,
  Virtualizer,
} from "react-aria-components";
import { useMemo, type ReactNode } from "react";
import { Spinner } from "../components/spinner/spinner";

/** What every list that can be long accepts. Internal: lists extend it. */
export interface LongListProps {
  /**
   * Draws only the rows in view, so thousands stay fast. The page can scroll as usual. The
   * browser's own search doesn't find the rest, so offer a `SearchField`.
   */
  isVirtualized?: boolean;
}

/** What every list that arrives in parts accepts, beside `items`. */
export interface LoadMoreProps {
  /** Gets the next rows as people near the end. Leave it out when there are no more. */
  onLoadMore?: () => void;
  /** Shows a spinner after the last row while more are on their way */
  isPending?: boolean;
}

export function LongList({
  isOn,
  rowHeight,
  headingHeight,
  gap,
  padding,
  children,
}: {
  isOn?: boolean;
  /** About how tall a row is. Each is measured once it shows. */
  rowHeight: number;
  headingHeight?: number;
  gap?: number;
  padding?: number;
  children: ReactNode;
}) {
  const options = useMemo<ListLayoutOptions>(
    () => ({
      estimatedRowSize: rowHeight,
      ...(headingHeight && { estimatedHeadingSize: headingHeight }),
      gap,
      padding,
    }),
    [rowHeight, headingHeight, gap, padding],
  );
  return isOn ? (
    <Virtualizer layout={ListLayout} layoutOptions={options}>
      {children}
    </Virtualizer>
  ) : (
    children
  );
}

export function Rows<T extends object>({
  items,
  dependencies,
  children,
}: {
  items?: Iterable<T>;
  dependencies?: readonly unknown[];
  children?: ReactNode | ((item: T) => ReactNode);
}) {
  return (
    <Collection items={items} dependencies={dependencies as unknown[]}>
      {children}
    </Collection>
  );
}

export const MoreSpinner = () => (
  <div className="ct-load-more">
    <Spinner size="sm" />
  </div>
);
