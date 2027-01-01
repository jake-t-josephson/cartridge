import type { KeyboardEvent } from "react";

/** Whether the key is part of a shortcut, such as Alt and the left arrow to go back. */
export const hasModifier = (event: KeyboardEvent) =>
  event.altKey || event.ctrlKey || event.metaKey;
