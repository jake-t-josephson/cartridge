import type { ReactNode } from "react";

/** Whether there is something to show. A 0 is. */
export const hasContent = (node: ReactNode) => !!node || node === 0;
