import type { CanvasValue } from "./value";

const MOST = 100;

export interface History {
  past: CanvasValue[];
  now: CanvasValue;
  next: CanvasValue[];
  typingIn: string | null;
}

export const startHistory = (now: CanvasValue): History => ({
  past: [],
  now,
  next: [],
  typingIn: null,
});

export function remember(
  history: History,
  now: CanvasValue,
  typingIn: string | null,
): History {
  const isSameWords = typingIn !== null && typingIn === history.typingIn;
  return {
    past: isSameWords ? history.past : [...history.past, history.now].slice(-MOST),
    now,
    next: [],
    typingIn,
  };
}

export function undo(history: History): History {
  const before = history.past.at(-1);
  if (!before) return history;
  return {
    past: history.past.slice(0, -1),
    now: before,
    next: [history.now, ...history.next],
    typingIn: null,
  };
}

export function redo(history: History): History {
  const [after, ...next] = history.next;
  if (!after) return history;
  return { past: [...history.past, history.now], now: after, next, typingIn: null };
}
