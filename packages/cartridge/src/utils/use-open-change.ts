import { useContext, useEffect, useRef } from "react";
import { OverlayTriggerStateContext } from "react-aria-components";

interface OpenProps {
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

/** Runs an overlay's own `onOpenChange` inside a trigger too, where React Aria only tells the trigger. Pass on what it returns. */
export function useOpenChange({ isOpen, defaultOpen, onOpenChange }: OpenProps) {
  const trigger = useContext(OverlayTriggerStateContext);
  const isTriggered =
    isOpen === undefined && defaultOpen === undefined && trigger !== null;
  const isShown = isTriggered && trigger.isOpen;
  const wasShown = useRef(isShown);
  const tell = useRef(onOpenChange);
  useEffect(() => {
    tell.current = onOpenChange;
  });
  useEffect(() => {
    if (wasShown.current === isShown) return;
    wasShown.current = isShown;
    tell.current?.(isShown);
  }, [isShown]);
  return isTriggered ? undefined : onOpenChange;
}
