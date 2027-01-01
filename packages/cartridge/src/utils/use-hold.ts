import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

const HOLD_MS = 450;
const SLIP_PX = 10;

const stopClick = (event: Event) => {
  event.preventDefault();
  event.stopPropagation();
};

/** Calls `onHold` with a row's key when a finger stays on it. Buttons in the row don't get in the way. */
export function useHold(onHold: ((key: string) => void) | undefined) {
  const end = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => end.current?.(), []);
  if (!onHold) return {};

  return {
    onPointerDownCapture(event: ReactPointerEvent) {
      end.current?.();
      const target = event.target as HTMLElement;
      const key = target.closest<HTMLElement>('[role="row"][data-key]')?.dataset.key;
      if (event.pointerType !== "touch" || !event.isPrimary || !key) return;
      const { clientX, clientY } = event;
      const held = new AbortController();
      const press = new AbortController();
      const during = { capture: true, signal: held.signal };
      const stop = () => {
        clearTimeout(timer);
        held.abort();
      };
      end.current = () => {
        stop();
        press.abort();
      };
      const timer = setTimeout(() => {
        stop();
        target.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
        window.addEventListener("pointercancel", () => press.abort(), {
          capture: true,
          signal: press.signal,
        });
        document.addEventListener("click", stopClick, {
          capture: true,
          signal: press.signal,
        });
        onHold(key);
      }, HOLD_MS);
      window.addEventListener(
        "pointermove",
        (move) => {
          if (Math.hypot(move.clientX - clientX, move.clientY - clientY) > SLIP_PX)
            stop();
        },
        during,
      );
      window.addEventListener("scroll", stop, during);
      window.addEventListener("pointercancel", () => end.current?.(), during);
      window.addEventListener(
        "pointerup",
        () => {
          stop();
          setTimeout(() => press.abort(), 400);
        },
        { capture: true, signal: press.signal },
      );
      window.addEventListener("contextmenu", (menu) => menu.preventDefault(), {
        capture: true,
        signal: press.signal,
      });
    },
  };
}
