import { createContext } from "react";

/** Places in an `AppShell` that the page inside it fills. */
export const ShellSlots = createContext<{
  /** The end of the header, for the page's actions */
  actions: HTMLElement | null;
  /** Beside the page, for a `SidePanel` */
  side: HTMLElement | null;
}>({ actions: null, side: null });
