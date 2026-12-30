import { useCallback, useEffect, useRef, type Ref, type RefCallback } from "react";
import type { LoadMoreProps } from "./long-list";

const endOf = (el: HTMLElement) =>
  el.getBoundingClientRect().top - el.scrollTop + el.scrollHeight;

export function useLoadMore<E extends HTMLElement>(
  ref: Ref<E> | undefined,
  { onLoadMore, isPending }: LoadMoreProps,
): RefCallback<E> {
  const list = useRef<E>(null);
  const load = useRef<() => void>(undefined);
  const askedAt = useRef<number>(undefined);
  const isOn = Boolean(onLoadMore);

  const check = useCallback((isScrolling: boolean) => {
    const el = list.current;
    if (!el?.isConnected || endOf(el) > window.innerHeight * 2) return;
    if (!isScrolling && askedAt.current === el.scrollHeight) return;
    const ask = load.current;
    if (!ask) return;
    askedAt.current = el.scrollHeight;
    load.current = undefined;
    ask();
  }, []);

  useEffect(() => {
    load.current = isPending ? undefined : onLoadMore;
    if (!isOn || isPending) return;
    const frame = requestAnimationFrame(() => check(false));
    return () => cancelAnimationFrame(frame);
  });

  useEffect(() => {
    if (!isOn) return;
    const onScroll = () => check(true);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, [isOn, check]);

  return useCallback(
    (el: E | null) => {
      list.current = el;
      if (typeof ref === "function") return ref(el);
      if (ref) ref.current = el;
    },
    [ref],
  );
}
