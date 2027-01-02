import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Button } from "react-aria-components";
import { X } from "lucide-react";
import { useStrings, useScopeAttrs } from "../../provider/ui-provider";
import { TONE_ICONS } from "../../utils/tone-icons";
import type { Tone } from "../../vocabulary";
import { Button as ActionButton } from "../button/button";

interface Toast {
  id: number;
  message: ReactNode;
  tone: Tone;
  duration: number;
  actionLabel?: string;
  onAction?: () => void;
}

export interface ToastOptions {
  /** `danger` interrupts screen readers; the others wait their turn */
  tone?: Tone;
  /** Milliseconds on screen: 4000, or 8000 with an action. 0 keeps it until dismissed. Pauses while pointed at or focused. */
  duration?: number;
  /** Names a button in the message, such as "Undo" */
  actionLabel?: string;
  /** What that button does. The message goes away after it. */
  onAction?: () => void;
}

let toasts: Toast[] = [];
let nextId = 0;
const SWIPE_TO_DISMISS = 48;
const listeners = new Set<() => void>();

function update(next: Toast[]) {
  toasts = next;
  listeners.forEach((listener) => {
    listener();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Shows a short message that goes away by itself, from anywhere in the app. Needs one
 * `ToastRegion` on the page. If people must act on it, use `Alert` or `AlertDialog`.
 * `toastQueue.add(message, { tone, actionLabel, onAction })` returns an id for
 * `toastQueue.remove(id)`. Offer Undo for what can be undone, instead of asking first.
 *
 * @example
 * <Button onPress={() => { toastQueue.add("Budget saved", { tone: "success" }); }}>Save</Button>
 *
 * @example
 * <Button
 *   onPress={() => {
 *     toastQueue.add("Coffee Bar skipped", { actionLabel: "Undo", onAction: () => { console.log("undone"); } });
 *   }}
 * >
 *   Skip
 * </Button>
 */
export const toastQueue = {
  add(
    message: ReactNode,
    {
      tone = "neutral",
      actionLabel,
      onAction,
      duration = actionLabel ? 8000 : 4000,
    }: ToastOptions = {},
  ) {
    const id = nextId++;
    update([...toasts, { id, message, tone, duration, actionLabel, onAction }]);
    return id;
  },
  remove(id: number) {
    update(toasts.filter((t) => t.id !== id));
  },
};

export interface ToastRegionProps {
  /** Where on the screen they appear */
  placement?: "top" | "top end" | "bottom" | "bottom end";
}

/**
 * Where toasts appear, also over an open `Dialog`. Render it once, near the root of the app.
 * F6 moves the keyboard to them and back, and Escape dismisses the one in focus. On a phone
 * the newest shows, as wide as the screen, and a swipe down or aside dismisses it.
 *
 * @example
 * <UIProvider>
 *   <ToastRegion placement="bottom end" />
 * </UIProvider>
 */
export function ToastRegion({ placement = "bottom end" }: ToastRegionProps) {
  const scopeAttrs = useScopeAttrs();
  const all = useSyncExternalStore(
    subscribe,
    () => toasts,
    () => toasts,
  );
  const region = useRef<HTMLDivElement>(null);
  const before = useRef<HTMLElement>(null);
  const isEmpty = all.length === 0;

  useEffect(() => {
    if (document.activeElement === document.body) before.current?.focus();
  }, [all]);

  useEffect(() => {
    if (isEmpty) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "F6" || event.defaultPrevented) return;
      event.preventDefault();
      if (region.current?.contains(document.activeElement)) before.current?.focus();
      else region.current?.querySelector("button")?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isEmpty]);

  function noteFocus({ type, currentTarget, relatedTarget }: FocusEvent<HTMLElement>) {
    if (currentTarget.contains(relatedTarget)) return;
    before.current =
      type === "focus" && relatedTarget instanceof HTMLElement ? relatedTarget : null;
  }

  const urgent = all.filter((t) => t.tone === "danger");
  const polite = all.filter((t) => t.tone !== "danger");

  return (
    <div
      {...scopeAttrs}
      ref={region}
      className="ct-toast-region"
      data-placement={placement}
      data-react-aria-top-layer="true"
      onFocus={noteFocus}
      onBlur={noteFocus}
    >
      <div role="status" className="ct-toast-list">
        {polite.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </div>
      <div role="alert" className="ct-toast-list">
        {urgent.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </div>
    </div>
  );
}

/** Moves a toast with the finger, and dismisses it when it went far enough down or aside. */
function useSwipeAway(dismiss: () => void) {
  const start = useRef<{ x: number; y: number }>(null);
  const moved = (e: PointerEvent) => ({
    x: e.clientX - (start.current?.x ?? e.clientX),
    y: Math.max(0, e.clientY - (start.current?.y ?? e.clientY)),
  });
  const place = (el: HTMLElement, { x, y }: { x: number; y: number }) => {
    el.style.setProperty("--ct-drag-x", `${x}px`);
    el.style.setProperty("--ct-drag-y", `${y}px`);
  };
  const end = (e: PointerEvent<HTMLElement>, isDone: boolean) => {
    if (!start.current) return;
    const { x, y } = moved(e);
    start.current = null;
    delete e.currentTarget.dataset.dragging;
    if (isDone && Math.max(Math.abs(x), y) > SWIPE_TO_DISMISS) dismiss();
    else place(e.currentTarget, { x: 0, y: 0 });
  };
  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.pointerType !== "touch" || !e.isPrimary) return;
      if (e.target instanceof Element && e.target.closest("button")) return;
      start.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = "";
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (start.current) place(e.currentTarget, moved(e));
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      end(e, true);
    },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => {
      end(e, false);
    },
  };
}

function ToastItem({ toast }: { toast: Toast }) {
  const strings = useStrings();
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setHovered] = useState(false);
  const [isFocused, setFocused] = useState(false);
  const isPaused = isHovered || isFocused;
  const isLeaving = useRef(false);
  const { id, duration } = toast;
  const Icon = toast.tone === "neutral" ? null : TONE_ICONS[toast.tone];

  const dismiss = useCallback(() => {
    if (isLeaving.current) return;
    isLeaving.current = true;
    const el = ref.current;
    if (el) el.dataset.exiting = "";
    const ms = el
      ? parseFloat(getComputedStyle(el).getPropertyValue("--ct-dur-base")) || 0
      : 0;
    setTimeout(() => {
      toastQueue.remove(id);
    }, ms);
  }, [id]);

  const swipe = useSwipeAway(dismiss);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (ref.current) ref.current.dataset.visible = "";
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (duration <= 0 || isPaused) return;
    const timer = setTimeout(dismiss, duration);
    return () => {
      clearTimeout(timer);
    };
  }, [duration, isPaused, dismiss]);

  return (
    <div
      ref={ref}
      className="ct-toast"
      data-tone={toast.tone}
      data-brief={duration > 0 || undefined}
      {...swipe}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        dismiss();
      }}
      onPointerEnter={(event) => {
        setHovered(event.pointerType !== "touch");
      }}
      onPointerLeave={() => {
        setHovered(false);
      }}
      onFocus={() => {
        setFocused(true);
      }}
      onBlur={() => {
        setFocused(false);
      }}
    >
      {Icon && (
        <span className="ct-toast__icon">
          <Icon size={14} aria-hidden="true" />
        </span>
      )}
      <span className="ct-toast__message">{toast.message}</span>
      {toast.actionLabel && (
        <ActionButton
          variant="link"
          className="ct-toast__action"
          onPress={() => {
            if (isLeaving.current) return;
            dismiss();
            toast.onAction?.();
          }}
        >
          {toast.actionLabel}
        </ActionButton>
      )}
      <Button
        className="ct-toast__close"
        aria-label={strings.closeLabel}
        onPress={dismiss}
      >
        <X size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}
