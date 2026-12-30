import { useEffect, useState, type RefObject } from "react";

const OVERLAY = "[role=dialog], [role=menu], [role=listbox], .ct-editor-menu, .ct-scrim";

/**
 * Whether someone is working in part of the page: from when it gets focus until they press or
 * focus something else. Menus and dialogs it opens count as inside, so they don't end it.
 */
export function useIsInside(ref: RefObject<HTMLElement | null>, isEnabled: boolean) {
  const [isInside, setIsInside] = useState(false);
  useEffect(() => {
    if (!isEnabled) return;
    const onChange = ({ type, target }: Event) => {
      if (!(target instanceof Element)) return;
      if (ref.current?.contains(target)) {
        if (type === "focusin") setIsInside(true);
      } else if (!target.closest(OVERLAY)) setIsInside(false);
    };
    document.addEventListener("focusin", onChange);
    document.addEventListener("pointerdown", onChange);
    return () => {
      document.removeEventListener("focusin", onChange);
      document.removeEventListener("pointerdown", onChange);
    };
  }, [ref, isEnabled]);
  return isInside && isEnabled;
}
