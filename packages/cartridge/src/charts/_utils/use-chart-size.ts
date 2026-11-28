import { useCallback, useEffect, useRef, useState } from "react";

export interface ChartSize {
  width: number;
  height: number;
}

/** Tracks the content-box size of a container element via ResizeObserver. */
export function useChartSize(fallbackWidth = 400): {
  size: ChartSize;
  containerRef: (node: HTMLElement | null) => void;
} {
  const [size, setSize] = useState<ChartSize>({ width: fallbackWidth, height: 0 });
  const observerRef = useRef<ResizeObserver | null>(null);

  const containerRef = useCallback((node: HTMLElement | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
    if (!node) return;

    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(node);
    observerRef.current = observer;
    // Fire immediately for initial size
    setSize({ width: node.offsetWidth, height: node.offsetHeight });
  }, []);

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  return { size, containerRef };
}
