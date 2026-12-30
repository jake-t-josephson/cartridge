/** Gives everything a size in tests, where nothing is laid out, so charts draw. */
export function giveSizes(width = 320, height = 200) {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globalThis.IntersectionObserver ??= class {
    root = null;
    rootMargin = "";
    scrollMargin = "";
    thresholds = [];
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  };
  const size = (value: number) => ({ configurable: true, get: () => value });
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", size(width));
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", size(height));
}
