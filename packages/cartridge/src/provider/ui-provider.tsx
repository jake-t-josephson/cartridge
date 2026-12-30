import { I18nProvider, RouterProvider } from "react-aria-components";
import { createContext, useContext, type ReactNode } from "react";

type Theme = "light" | "dark" | "system";
type Density = "compact" | "default" | "touch";
/** The styles you can load. */
export type Cartridge = "classic" | "modern" | "handheld";

interface ScopeAttrs {
  "data-theme"?: "light" | "dark";
  "data-density"?: "compact" | "touch";
  "data-cartridge"?: Cartridge;
  "data-color-blind"?: "";
  "data-private"?: "";
}

const ScopeContext = createContext<ScopeAttrs>({});

/**
 * The current theme, density, cartridge and colours as attributes. Spread them on anything you
 * render outside the page tree, so it looks the same. Cartridge does this for its own.
 */
export function useScopeAttrs(): ScopeAttrs {
  return useContext(ScopeContext);
}

export interface UIProviderProps {
  children: ReactNode;
  /** For dates and numbers, such as "en-US" */
  locale?: string;
  /** Your router's navigate function */
  navigate?: (path: string, options?: unknown) => void;
  /** Your router's function that turns an address into a link */
  useHref?: (href: string) => string;
  /** `system` follows the device */
  theme?: Theme;
  /** `touch` makes controls bigger, `compact` smaller */
  density?: Density;
  /** The style: `classic` is chunky, `modern` is thin and plain, `handheld` is a green screen */
  cartridge?: Cartridge;
  /** Swaps green and red for blue-green and orange, which are easier to tell apart */
  isColorBlindSafe?: boolean;
  /** Privacy mode: hides amounts by blurring everything marked `isSensitive` */
  isPrivate?: boolean;
  /** The words Cartridge adds by itself, such as `spinnerLabel` and `closeLabel`, in your own */
  strings?: Partial<CartridgeStrings>;
}

interface CartridgeStrings {
  spinnerLabel: string;
  clearLabel: string;
  closeLabel: string;
  backLabel: string;
  actionFailed: string;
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
}

const defaultStrings: CartridgeStrings = {
  spinnerLabel: "Loading",
  clearLabel: "Clear",
  closeLabel: "Close",
  backLabel: "Back",
  actionFailed: "That didn’t work. Please try again.",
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
};

const LocaleContext = createContext("en-US");
export const StringsContext = createContext<CartridgeStrings>(defaultStrings);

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
  theme = "system",
  density = "default",
  cartridge,
  isColorBlindSafe,
  isPrivate,
  strings,
}: UIProviderProps) {
  const resolvedTheme = theme === "system" ? undefined : theme;
  const resolvedDensity = density === "default" ? undefined : density;
  const outer = useScopeAttrs();
  const outerStrings = useContext(StringsContext);
  const outerLocale = useContext(LocaleContext);
  const locale = ownLocale ?? outerLocale;

  const scopeAttrs: ScopeAttrs = {
    ...outer,
    ...(resolvedTheme && { "data-theme": resolvedTheme }),
    ...(resolvedDensity && { "data-density": resolvedDensity }),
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
        <div {...scopeAttrs} style={{ display: "contents" }}>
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
