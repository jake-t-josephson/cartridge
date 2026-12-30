import { type ComponentType, createContext } from "react";

/** Something of yours that can be put on a canvas as a card, and opened from there. */
export interface CanvasLink {
  label: string;
  href: string;
  /** What to know about it now, such as "In progress". The card always shows the newest. */
  detail?: string;
  Icon?: ComponentType<{ size?: number }>;
}

interface CanvasTools {
  editing: string | null;
  isReadOnly: boolean;
  links: ReadonlyMap<string, CanvasLink>;
  write: (id: string, text: string, height?: number) => void;
  stopWriting: () => void;
  loadImage: (src: string) => Promise<string>;
}

export const CanvasContext = createContext<CanvasTools>({
  editing: null,
  isReadOnly: false,
  links: new Map(),
  write: () => {},
  stopWriting: () => {},
  loadImage: (src) => Promise.resolve(src),
});
