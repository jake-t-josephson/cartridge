import { I18nProvider, RouterProvider } from "react-aria-components";
import { createContext, useContext, type ReactNode } from "react";

type Theme = "light" | "dark" | "system";
type Density = "compact" | "default" | "touch";
/** The styles you can load. */
export type Cartridge = "classic" | "modern" | "handheld";

interface ScopeAttrs {
  "data-theme"?: Theme;
  "data-density"?: "compact" | "touch";
  "data-cartridge"?: Cartridge;
  "data-color-blind"?: "";
  "data-private"?: "";
}

const ScopeContext = createContext<ScopeAttrs | null>(null);

/**
 * The current theme, density, cartridge and colours as attributes. Spread them on anything you
 * render outside the page tree, so it looks the same. Cartridge does this for its own.
 */
export function useScopeAttrs(): ScopeAttrs {
  return useContext(ScopeContext) ?? {};
}

export interface UIProviderProps {
  children: ReactNode;
  /** For dates and numbers, such as "en-US" */
  locale?: string;
  /** Your router's navigate function */
  navigate?: (path: string, options?: unknown) => void;
  /** Your router's function that turns an address into a link */
  useHref?: (href: string) => string;
  /** `system` follows the device. Without it, the one around it, or the device */
  theme?: Theme;
  /** `touch` makes controls bigger, `compact` smaller, and `default` bigger only for fingers */
  density?: Density;
  /** The style, `classic` to start with: `classic` is chunky, `modern` is thin and plain, `handheld` is a green screen */
  cartridge?: Cartridge;
  /** Swaps green and red for blue-green and orange, which are easier to tell apart */
  isColorBlindSafe?: boolean;
  /** Privacy mode: hides amounts by blurring everything marked `isSensitive` */
  isPrivate?: boolean;
  /** The words Cartridge adds by itself, such as `spinnerLabel` and `closeLabel`, in your own */
  strings?: Partial<CartridgeStrings>;
}

export interface CartridgeStrings {
  spinnerLabel: string;
  clearLabel: string;
  closeLabel: string;
  backLabel: string;
  actionFailed: string;
  screenFailed: string;
  noMatches: string;
  createLabel: string;
  selectedLabel: string;
  pickedLabel: string;
  addLabel: string;
  doneLabel: string;
  moreLabel: string;
  byHourLabel: string;
  untimedLabel: string;
  openPageLabel: string;
  pageActionsLabel: string;
  copyLabel: string;
  copiedLabel: string;
  codeLabel: string;
  changesLabel: string;
  addedLabel: string;
  removedLabel: string;
  changedLabel: string;
  unchangedLabel: string;
  nothingChanged: string;
  sendLabel: string;
  stopLabel: string;
  newestLabel: string;
  answeringLabel: string;
  approveLabel: string;
  denyLabel: string;
  undoLabel: string;
  deniedLabel: string;
  failedLabel: string;
  undoneLabel: string;
  neverLabel: string;
  askLabel: string;
  aloneLabel: string;
  anyTimeLabel: string;
  nothingPlanned: string;
  moreCountLabel: string;
  itemLabel: string;
  itemsLabel: string;
  toLabel: string;
  fromLabel: string;
  ofLabel: string;
  overLabel: string;
  otherLabel: string;
  totalLabel: string;
  valueLabel: string;
  shareLabel: string;
  differenceLabel: string;
  leavesLabel: string;
  chartKeysHint: string;
  endsInLabel: string;
  barcodeLabel: string;
  previousPageLabel: string;
  nextPageLabel: string;
  pageLabel: string;
  addPictureLabel: string;
  changePictureLabel: string;
  selectPlaceholder: string;
  confirmLabel: string;
  cancelLabel: string;
  upLabel: string;
  downLabel: string;
  mainNavigationLabel: string;
  nextLabel: string;
  otherAnswerLabel: string;
  removeLabel: string;
  retryLabel: string;
  showPasswordLabel: string;
  sourcesLabel: string;
  suggestionsLabel: string;
  pickFilesLabel: string;
  pickFileLabel: string;
  dropFilesLabel: string;
  dropFileLabel: string;
  starLabel: string;
  starsLabel: string;
  wrongFile: string;
}

const defaultStrings: CartridgeStrings = {
  spinnerLabel: "Loading",
  clearLabel: "Clear",
  closeLabel: "Close",
  backLabel: "Back",
  actionFailed: "That didn’t work. Please try again.",
  screenFailed: "This screen couldn’t be shown.",
  noMatches: "Nothing matches",
  createLabel: "Create",
  selectedLabel: "selected",
  pickedLabel: "Picked",
  addLabel: "Add on",
  doneLabel: "Done",
  moreLabel: "more on",
  byHourLabel: "by hour",
  untimedLabel: "Show everything without an hour",
  openPageLabel: "Open as a page",
  pageActionsLabel: "Page actions",
  copyLabel: "Copy",
  copiedLabel: "Copied",
  codeLabel: "Code",
  changesLabel: "Changes",
  addedLabel: "Added",
  removedLabel: "Removed",
  changedLabel: "Changed",
  unchangedLabel: "unchanged",
  nothingChanged: "Nothing changed",
  sendLabel: "Send",
  stopLabel: "Stop",
  newestLabel: "Go to the newest",
  answeringLabel: "Writing an answer",
  approveLabel: "Allow",
  denyLabel: "Don’t allow",
  undoLabel: "Undo",
  deniedLabel: "Denied",
  failedLabel: "Failed",
  undoneLabel: "Undone",
  neverLabel: "Never",
  askLabel: "Ask first",
  aloneLabel: "By itself",
  anyTimeLabel: "Any time",
  nothingPlanned: "Nothing planned",
  moreCountLabel: "more",
  itemLabel: "item",
  itemsLabel: "items",
  toLabel: "to",
  fromLabel: "From",
  ofLabel: "of",
  overLabel: "over",
  otherLabel: "Other",
  totalLabel: "Total",
  valueLabel: "Value",
  shareLabel: "Share",
  differenceLabel: "Change",
  leavesLabel: "Leaves",
  chartKeysHint: "Use the left and right arrow keys to read values.",
  endsInLabel: "Ends in",
  barcodeLabel: "barcode",
  previousPageLabel: "Previous page",
  nextPageLabel: "Next page",
  pageLabel: "Page",
  addPictureLabel: "Add picture",
  changePictureLabel: "Change picture",
  selectPlaceholder: "Select…",
  confirmLabel: "Confirm",
  cancelLabel: "Cancel",
  upLabel: "Up",
  downLabel: "Down",
  mainNavigationLabel: "Main navigation",
  nextLabel: "Next",
  otherAnswerLabel: "Something else",
  removeLabel: "Remove",
  retryLabel: "Try again",
  showPasswordLabel: "Show password",
  sourcesLabel: "Sources",
  suggestionsLabel: "Suggestions",
  pickFilesLabel: "Pick files",
  pickFileLabel: "Pick a file",
  dropFilesLabel: "or drop them here",
  dropFileLabel: "or drop it here",
  starLabel: "star",
  starsLabel: "stars",
  wrongFile: "That kind of file can’t go here.",
};

const LocaleContext = createContext("en-US");
export const StringsContext = createContext<CartridgeStrings>(defaultStrings);
/** The words Cartridge adds by itself, for its own components. */
export const useStrings = () => useContext(StringsContext);

/**
 * Sets theme, density, cartridge and language for everything inside it. Render it once,
 * at the root. To change something later, such as `isPrivate`, keep it in state there. One
 * inside another is fine and only changes what you set. Pass `navigate` and `useHref` together to use your router for links.
 *
 * @example
 * <UIProvider theme="dark" density="compact" cartridge="modern">
 *   <Button>Save</Button>
 * </UIProvider>
 */
export function UIProvider({
  children,
  locale: ownLocale,
  navigate,
  useHref,
  theme,
  density,
  cartridge,
  isColorBlindSafe,
  isPrivate,
  strings,
}: UIProviderProps) {
  const outer = useContext(ScopeContext);
  const outerStrings = useContext(StringsContext);
  const outerLocale = useContext(LocaleContext);
  const locale = ownLocale ?? outerLocale;

  const scopeAttrs: ScopeAttrs = {
    "data-cartridge": "classic",
    ...outer,
    ...(theme && { "data-theme": theme }),
    ...(density && { "data-density": density === "default" ? undefined : density }),
    ...(cartridge && { "data-cartridge": cartridge }),
    ...(isColorBlindSafe !== undefined && {
      "data-color-blind": isColorBlindSafe ? "" : undefined,
    }),
    ...(isPrivate !== undefined && { "data-private": isPrivate ? "" : undefined }),
  };

  const mergedStrings = { ...outerStrings, ...strings };

  const inner = (
    <StringsContext value={mergedStrings}>
      <ScopeContext value={scopeAttrs}>
        <div
          {...scopeAttrs}
          data-ct-root={outer ? undefined : ""}
          style={{ display: "contents" }}
        >
          <LocaleContext value={locale}>
            <I18nProvider locale={locale}>{children}</I18nProvider>
          </LocaleContext>
        </div>
      </ScopeContext>
    </StringsContext>
  );

  if (navigate && useHref) {
    return (
      <RouterProvider navigate={navigate} useHref={useHref}>
        {inner}
      </RouterProvider>
    );
  }

  return inner;
}
