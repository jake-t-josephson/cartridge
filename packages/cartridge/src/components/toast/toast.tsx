import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { Button } from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode } from "react";

// ── Queue ─────────────────────────────────────────────────────────────────────

type ToastVariant = "default" | "success" | "warning" | "critical";

export interface ToastEntry {
  id: string;
  message: ReactNode;
  variant: ToastVariant;
  duration: number;
}

type Subscriber = () => void;

interface ToastQueue {
  toasts: ToastEntry[];
  add: (message: ReactNode, options?: { variant?: ToastVariant; duration?: number }) => void;
  remove: (id: string) => void;
}

function createQueue(): ToastQueue {
  let toasts: ToastEntry[] = [];
  const subscribers = new Set<Subscriber>();

  const notify = () => subscribers.forEach((s) => s());

  return {
    get toasts() { return toasts; },
    add(message, options = {}) {
      const entry: ToastEntry = {
        id: `ct-toast-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        message,
        variant: options.variant ?? "default",
        duration: options.duration ?? 4000,
      };
      toasts = [...toasts, entry];
      notify();

      if (entry.duration > 0) {
        setTimeout(() => {
          toasts = toasts.filter((t) => t.id !== entry.id);
          notify();
        }, entry.duration);
      }
    },
    remove(id) {
      toasts = toasts.filter((t) => t.id !== id);
      notify();
    },
    // Internal subscription for ToastRegion
    _subscribe(fn: Subscriber) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  } as ToastQueue & { _subscribe: (fn: Subscriber) => () => void };
}

/** Default app-wide toast queue. Pass to <ToastRegion queue={queue}> */
export const toastQueue = createQueue() as ToastQueue & {
  _subscribe: (fn: Subscriber) => () => void;
};

// ── Context (optional — lets useToast() work without prop drilling) ───────────

const ToastQueueContext = createContext(toastQueue);

export function useToast() {
  return useContext(ToastQueueContext);
}

// ── ToastRegion ───────────────────────────────────────────────────────────────

export interface ToastRegionProps {
  queue?: typeof toastQueue;
  position?: "top" | "top-end" | "bottom" | "bottom-end";
}

export function ToastRegion({ queue = toastQueue, position = "bottom-end" }: ToastRegionProps) {
  const scopeAttrs = useScopeAttrs();
  const [toasts, setToasts] = useState<ToastEntry[]>([...queue.toasts]);

  useEffect(() => {
    return (queue as typeof toastQueue)._subscribe(() => {
      setToasts([...queue.toasts]);
    });
  }, [queue]);

  if (toasts.length === 0) return null;

  return (
    <div
      {...scopeAttrs}
      className="ct-toast-region"
      data-position={position}
      aria-live="polite"
      aria-atomic="false"
      aria-label="Notifications"
      role="region"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} entry={t} onRemove={() => queue.remove(t.id)} />
      ))}
    </div>
  );
}

// ── ToastItem ─────────────────────────────────────────────────────────────────

interface ToastItemProps {
  entry: ToastEntry;
  onRemove: () => void;
}

function ToastItem({ entry, onRemove }: ToastItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.dataset.entering = "";
    const id = requestAnimationFrame(() => {
      delete el.dataset.entering;
      el.dataset.visible = "";
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const handleRemove = useCallback(() => {
    const el = ref.current;
    if (!el) { onRemove(); return; }
    el.dataset.exiting = "";
    const ms = parseFloat(getComputedStyle(el).getPropertyValue("--ct-dur-base")) || 140;
    setTimeout(onRemove, ms);
  }, [onRemove]);

  return (
    <div
      ref={ref}
      className="ct-toast"
      data-variant={entry.variant}
      role="alert"
    >
      <span className="ct-toast__message">{entry.message}</span>
      <Button
        className="ct-toast__close"
        aria-label="Dismiss notification"
        onPress={handleRemove}
      >
        ✕
      </Button>
    </div>
  );
}
