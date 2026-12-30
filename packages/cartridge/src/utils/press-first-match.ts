import type { KeyboardEvent } from "react";

/** Enter picks the first match, also when typing left the list as it was and nothing is highlighted yet */
export function pressFirstMatch(event: KeyboardEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
  if (!input.value.trim() || input.getAttribute("aria-activedescendant")) return;
  const list = document.getElementById(input.getAttribute("aria-controls") ?? "");
  const first = list?.querySelector<HTMLElement>(
    ':is([role^="menuitem"], [role="option"]):not([aria-disabled="true"])',
  );
  if (!first) return;
  event.preventDefault();
  event.stopPropagation();
  first.click();
}
