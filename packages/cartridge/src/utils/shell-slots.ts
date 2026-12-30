import { createContext } from "react";

/** Places in an `AppShell` that the page inside it fills. */
export const ShellSlots = createContext<{
  /** The end of the header, for the page's actions */
  actions: HTMLElement | null;
  /** Beside the page, for a `SidePanel` */
  side: HTMLElement | null;
  /** An example inside a `Preview`, which must not change the app around it */
  isPreview?: boolean;
}>({ actions: null, side: null });
