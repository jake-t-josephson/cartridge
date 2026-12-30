import { type ReactNode, type Ref, useEffect, useRef } from "react";
import { Button } from "react-aria-components";
import { cx } from "../../utils/cx";

export interface SwipeViewProps {
  children: ReactNode;
  /** What swiping right goes to, such as "Previous week". Also a button for screen readers and keyboards. */
  previousLabel: string;
  /** What swiping left goes to, such as "Next week" */
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

const SLIP = 10;
const SCREEN_EDGE = 20;
const SLIDE = { duration: 160, easing: "ease-out" };

const isStill = () =>
  typeof matchMedia !== "function" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Swipe sideways on a phone to go back or forward, such as between weeks. Up and down still
 * scrolls. With a mouse, show buttons too.
 *
 * @example
 * <SwipeView
 *   previousLabel="Previous month"
 *   nextLabel="Next month"
 *   onPrevious={() => console.log("previous")}
 *   onNext={() => console.log("next")}
 * >
 *   <ScheduleMonth aria-label="January 2027" month="2027-01" items={[]} />
 * </SwipeView>
 */
export function SwipeView({
  children,
  previousLabel,
  nextLabel,
  onPrevious,
  onNext,
  className,
  ref,
}: SwipeViewProps) {
  const page = useRef<HTMLDivElement>(null);
  const go = useRef({ onPrevious, onNext });
  useEffect(() => {
    go.current = { onPrevious, onNext };
  });

  useEffect(() => {
    const element = page.current;
    const view = element?.parentElement;
    if (!element || !view) return;
    let from: { x: number; y: number; at: number } | null = null;
    let pointer: { id: number; target: EventTarget | null } | null = null;
    let by = 0;
    let isSwiping = false;
    let isSliding = false;

    const slide = async (start: number, end: number) => {
      if (isStill() || !element.animate) return;
      await element
        .animate(
          [
            { transform: `translateX(${start}px)` },
            { transform: `translateX(${end}px)` },
          ],
          SLIDE,
        )
        .finished.catch(() => {});
    };
    const rest = () => {
      element.style.transform = "";
      delete view.dataset.swiping;
    };
    const down = (event: PointerEvent) => {
      pointer = { id: event.pointerId, target: event.target };
    };
    const start = (event: TouchEvent) => {
      const touch = event.touches[0]!;
      const isOffEdge =
        touch.clientX > SCREEN_EDGE && touch.clientX < innerWidth - SCREEN_EDGE;
      from =
        event.touches.length === 1 && isOffEdge && !isSliding
          ? { x: touch.clientX, y: touch.clientY, at: event.timeStamp }
          : null;
      isSwiping = false;
      by = 0;
    };
    const move = (event: TouchEvent) => {
      if (!from) return;
      const touch = event.touches[0]!;
      const x = touch.clientX - from.x;
      const y = touch.clientY - from.y;
      if (!isSwiping) {
        if (event.defaultPrevented || event.touches.length > 1) {
          from = null;
          return;
        }
        if (Math.hypot(x, y) < SLIP) return;
        if (Math.abs(x) < Math.abs(y) * 1.5) {
          from = null;
          return;
        }
        isSwiping = true;
        view.dataset.swiping = "";
        pointer?.target?.dispatchEvent(
          new PointerEvent("pointercancel", { pointerId: pointer.id, bubbles: true }),
        );
      }
      if (event.cancelable) event.preventDefault();
      by = x;
      if (!isStill()) element.style.transform = `translateX(${x}px)`;
    };
    const end = async (event: TouchEvent) => {
      if (!from || !isSwiping) return;
      if (event.cancelable) event.preventDefault();
      const width = view.offsetWidth || innerWidth;
      const speed = Math.abs(by) / Math.max(event.timeStamp - from.at, 1);
      const isFar = Math.abs(by) > width / 4 || (speed > 0.4 && Math.abs(by) > 40);
      const goes = event.type === "touchend" && isFar;
      const way = Math.sign(by);
      from = null;
      isSwiping = false;
      isSliding = true;
      if (goes) {
        await slide(by, way * width);
        element.style.transform = isStill() ? "" : `translateX(${-way * width}px)`;
        if (way > 0) go.current.onPrevious();
        else go.current.onNext();
        await new Promise((done) => setTimeout(done));
        await slide(-way * width, 0);
      } else await slide(by, 0);
      isSliding = false;
      rest();
    };
    view.addEventListener("pointerdown", down, true);
    view.addEventListener("touchstart", start, { passive: true });
    view.addEventListener("touchmove", move, { passive: false });
    view.addEventListener("touchend", end, { passive: false });
    view.addEventListener("touchcancel", end);
    return () => {
      view.removeEventListener("pointerdown", down, true);
      view.removeEventListener("touchstart", start);
      view.removeEventListener("touchmove", move);
      view.removeEventListener("touchend", end);
      view.removeEventListener("touchcancel", end);
      rest();
    };
  }, []);

  return (
    <div ref={ref} className={cx("ct-swipe-view", className)}>
      <Button className="ct-swipe-view__button" onPress={onPrevious}>
        {previousLabel}
      </Button>
      <div ref={page}>{children}</div>
      <Button className="ct-swipe-view__button" onPress={onNext}>
        {nextLabel}
      </Button>
    </div>
  );
}
