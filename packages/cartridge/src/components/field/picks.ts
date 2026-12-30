import type { Key } from "react-aria-components";

export type PickMode = "single" | "multiple";

/** What `Select`, `ComboBox` and `ToggleGroup` share, so they are read in the same way. */
export interface PickProps<M extends PickMode> {
  /**
   * `multiple` picks several, and `value` is then an array
   * @default "single"
   */
  selectionMode?: M;
  /** The `id` of what is picked, or null. With `multiple`, an array of them. */
  value?: M extends "multiple" ? readonly Key[] : Key | null;
  /** What is picked at first, when you don't hold `value` yourself */
  defaultValue?: M extends "multiple" ? readonly Key[] : Key | null;
  /** Gets the `id` that was picked, or null. With `multiple`, an array of all of them. */
  onChange?: (value: M extends "multiple" ? Key[] : Key | null) => void;
}

export type OwnedByPicks =
  | "selectionMode"
  | "value"
  | "defaultValue"
  | "onChange"
  | "selectedKey"
  | "defaultSelectedKey"
  | "onSelectionChange";
