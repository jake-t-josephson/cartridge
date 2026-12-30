import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { DAY_MINUTES, rangeFrom } from "./layout";

export interface Range {
  date: string;
  from: number;
  to: number;
}

const HOLD_MS = 350;
const TOUCH_SLIP = 8;
const MOUSE_SLIP = 4;
const EDGE = 40;
const START_STEP = 30;

/**
 * Marks a stretch of one day: hold then drag with a finger, or just drag with a mouse.
 * A finger that moves before the hold is scrolling.
 */
export function useRange(
  hours: RefObject<HTMLDivElement | null>,
  onDone?: (range: Range) => void,
) {
  const [range, setRange] = useState<Range | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const isMarking = useRef(false);
  const wasMarked = useRef(false);

  useEffect(() => () => stop.current?.(), []);

  useEffect(() => {
    const element = hours.current;
    if (!element) return;
    const keepStill = (event: Event) => {
      if (event.cancelable && (isMarking.current || wasMarked.current))
        event.preventDefault();
    };
    element.addEventListener("touchmove", keepStill, { passive: false });
    element.addEventListener("touchend", keepStill, { passive: false });
    element.addEventListener("contextmenu", keepStill);
    return () => {
      element.removeEventListener("touchmove", keepStill);
      element.removeEventListener("touchend", keepStill);
      element.removeEventListener("contextmenu", keepStill);
    };
  }, [hours]);

  function start(date: string, down: ReactPointerEvent<HTMLDivElement>) {
    stop.current?.();
    wasMarked.current = false;
    const isSlot = (down.target as Element).closest(".ct-schedule__slot");
    if (!onDone || !isSlot || down.button !== 0 || !down.isPrimary) return;

    const column = down.currentTarget;
    const scroller = hours.current?.parentElement;
    const isTouch = down.pointerType !== "mouse";
    const { clientX, clientY, pointerId } = down;
    const minuteAt = (y: number) => {
      const { top, height } = column.getBoundingClientRect();
      return ((y - top) / height) * DAY_MINUTES;
    };
    const anchor = Math.floor(minuteAt(clientY) / START_STEP) * START_STEP;
    let marked: Range | null = null;
    let y = clientY;
    let hasMoved = false;
    let frame = 0;

    const mark = () => {
      const next = hasMoved
        ? rangeFrom(anchor, minuteAt(y))
        : { from: anchor, to: Math.min(anchor + 60, DAY_MINUTES) };
      if (marked?.from === next.from && marked.to === next.to) return;
      marked = { date, ...next };
      setRange(marked);
    };
    const followEdge = () => {
      if (scroller && hasMoved) {
        const { bottom } = scroller.getBoundingClientRect();
        const top = scroller.firstElementChild!.getBoundingClientRect().bottom;
        const past = Math.max(y - (bottom - EDGE), 0) - Math.max(top + EDGE - y, 0);
        if (past) {
          scroller.scrollTop += Math.max(-10, Math.min(10, past / 4));
          mark();
        }
      }
      frame = requestAnimationFrame(followEdge);
    };
    const begin = () => {
      isMarking.current = true;
      mark();
      frame = requestAnimationFrame(followEdge);
    };
    const timer = isTouch ? setTimeout(begin, HOLD_MS) : undefined;

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      const slip = Math.hypot(event.clientX - clientX, event.clientY - clientY);
      if (!isMarking.current) {
        if (slip <= (isTouch ? TOUCH_SLIP : MOUSE_SLIP)) return;
        if (isTouch) return end();
        begin();
      }
      if (slip > TOUCH_SLIP || !isTouch) hasMoved = true;
      y = event.clientY;
      mark();
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      const done = isMarking.current ? marked : null;
      wasMarked.current = !!done;
      end();
      if (done) onDone(done);
    };
    const cancel = (event: PointerEvent) => event.pointerId === pointerId && end();
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !isMarking.current) return;
      wasMarked.current = true;
      end();
    };
    function end() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", cancel, true);
      window.removeEventListener("keydown", escape, true);
      isMarking.current = false;
      stop.current = null;
      setRange(null);
    }
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", cancel, true);
    window.addEventListener("keydown", escape, true);
    stop.current = end;
  }

  return { range, start, wasMarked };
}
