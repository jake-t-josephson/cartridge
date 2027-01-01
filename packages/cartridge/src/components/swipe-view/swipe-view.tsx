import { type ComponentProps, useEffect, useRef } from "react";
import { Button } from "react-aria-components";
import { useStrings } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { ownsSideways } from "../../utils/owns-sideways";

export interface SwipeViewProps extends ComponentProps<"div"> {
  /** What swiping right goes to, such as "Previous week". Also a button for screen readers and keyboards. */
  previousLabel?: string;
  /** What swiping left goes to, such as "Next week" */
  nextLabel?: string;
  /** Leave it out when there is nothing before this. Return a promise if the next one takes a moment to load. */
  onPrevious?: () => unknown;
  /** Leave it out when there is nothing after this */
  onNext?: () => unknown;
}

const SLIP = 10;
const SCREEN_EDGE = 20;
const SLOWEST = 800;
const SLIDE = { duration: 160, easing: "ease-out" };

const isStill = () =>
  typeof matchMedia !== "function" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Swipe sideways on a phone to go back or forward, such as between weeks. Up and down still
 * scrolls, and a chart, slider or wide table inside keeps its own sideways drag. With a
 * mouse, show buttons too.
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
  ...props
}: SwipeViewProps) {
  const strings = useStrings();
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
        event.touches.length === 1 &&
        isOffEdge &&
        !isSliding &&
        (go.current.onPrevious || go.current.onNext) &&
        !ownsSideways(event.target, view)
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
      by = (x > 0 ? go.current.onPrevious : go.current.onNext) ? x : x / 4;
      if (!isStill()) element.style.transform = `translateX(${by}px)`;
    };
    const end = async (event: TouchEvent) => {
      if (!from || !isSwiping) return;
      if (event.cancelable) event.preventDefault();
      const width = view.offsetWidth || innerWidth;
      const speed = Math.abs(by) / Math.max(event.timeStamp - from.at, 1);
      const isFar = Math.abs(by) > width / 4 || (speed > 0.4 && Math.abs(by) > 40);
      const way = Math.sign(by);
      const change = way > 0 ? go.current.onPrevious : go.current.onNext;
      from = null;
      isSwiping = false;
      isSliding = true;
      if (change && event.type === "touchend" && isFar) {
        await slide(by, way * width);
        element.style.transform = isStill() ? "" : `translateX(${-way * width}px)`;
        await Promise.race([
          (async () => change())().catch(reportError),
          new Promise((done) => setTimeout(done, SLOWEST)),
        ]);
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
    <div
      {...props}
      className={cx("ct-swipe-view", className)}
      data-still={(!onPrevious && !onNext) || undefined}
    >
      {onPrevious && (
        <Button className="ct-swipe-view__button" onPress={() => void onPrevious()}>
          {previousLabel ?? strings.backLabel}
        </Button>
      )}
      <div ref={page}>{children}</div>
      {onNext && (
        <Button
          className="ct-swipe-view__button"
          data-side="end"
          onPress={() => void onNext()}
        >
          {nextLabel ?? strings.nextLabel}
        </Button>
      )}
    </div>
  );
}
