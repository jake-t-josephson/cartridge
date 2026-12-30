import { useCallback, useLayoutEffect, useRef, type FocusEvent } from "react";

/** Gives the focus back to where it came from when something goes away with the focus in it. Pass on what it returns as `onFocus`. */
export function useReturnFocus() {
  const element = useRef<HTMLElement>(null);
  const before = useRef<HTMLElement[]>([]);
  useLayoutEffect(
    () => () => {
      const gone = element.current;
      if (!gone?.contains(document.activeElement)) return;
      setTimeout(() => {
        if (gone.isConnected || document.activeElement !== document.body) return;
        before.current
          .filter((from) => from.isConnected)
          .at(-1)
          ?.focus();
      });
    },
    [],
  );
  return useCallback(
    ({ currentTarget, target, relatedTarget }: FocusEvent<HTMLElement>) => {
      if (!currentTarget.contains(target)) return;
      element.current = currentTarget;
      if (!(relatedTarget instanceof HTMLElement)) return;
      if (currentTarget.contains(relatedTarget)) return;
      before.current = [
        ...before.current.filter((from) => from.isConnected),
        relatedTarget,
      ];
    },
    [],
  );
}
