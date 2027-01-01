import { useState, useSyncExternalStore } from "react";

let isPressing = false;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (isPressing === next) return;
  isPressing = next;
  listeners.forEach((listener) => listener());
}

const press = (event: PointerEvent) => event.button === 0 && set(true);
const release = () => setTimeout(() => set(false));
const ENDS = ["pointerup", "pointercancel", "contextmenu", "dragend"];

function subscribe(listener: () => void) {
  if (!listeners.size) {
    window.addEventListener("pointerdown", press, true);
    ENDS.forEach((name) => window.addEventListener(name, release, true));
    window.addEventListener("blur", release);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    isPressing = false;
    window.removeEventListener("pointerdown", press, true);
    ENDS.forEach((name) => window.removeEventListener(name, release, true));
    window.removeEventListener("blur", release);
  };
}

/** Keeps a value as it was while a mouse button or finger is down, so nothing moves under it. */
export function useHeld<T>(value: T): T {
  const isHeld = useSyncExternalStore(
    subscribe,
    () => isPressing,
    () => false,
  );
  const [held, setHeld] = useState<{ value: T }>({ value });
  if (!isHeld && held.value !== value) setHeld({ value });
  return isHeld ? held.value : value;
}
