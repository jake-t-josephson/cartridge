import {
  I18nProvider,
  RouterProvider,
  type RouterConfig,
} from "react-aria-components";
import { createContext, useContext, type ReactNode } from "react";

type Theme = "light" | "dark" | "system";
type Density = "compact" | "default" | "touch";
type Intensity = "expressive" | "calm";

interface ScopeAttrs {
  "data-theme"?: "light" | "dark";
  "data-density"?: "compact" | "touch";
  "data-intensity"?: "calm";
}

const ScopeContext = createContext<ScopeAttrs>({});

/** Read the current theme/density/intensity to spread onto portalled elements
 *  (Popover, Modal, Toast) so they inherit the same visual context. */
export function useScopeAttrs(): ScopeAttrs {
  return useContext(ScopeContext);
}

export interface UIProviderProps {
  children: ReactNode;
  locale?: string;
  navigate?: RouterConfig["navigate"];
  useHref?: RouterConfig["useHref"];
  theme?: Theme;
  density?: Density;
  intensity?: Intensity;
  /** Override individual accessible strings Cartridge adds (e.g. spinner label). */
  strings?: Partial<CartridgeStrings>;
}

interface CartridgeStrings {
  spinnerLabel: string;
  clearLabel: string;
  closeLabel: string;
}

const defaultStrings: CartridgeStrings = {
  spinnerLabel: "Loading",
  clearLabel: "Clear",
  closeLabel: "Close",
};

export const StringsContext = createContext<CartridgeStrings>(defaultStrings);

export function UIProvider({
  children,
  locale = "en-US",
  navigate,
  useHref,
  theme = "system",
  density = "default",
  intensity = "expressive",
  strings,
}: UIProviderProps) {
  const resolvedTheme = theme === "system" ? undefined : theme;
  const resolvedDensity = density === "default" ? undefined : density;
  const resolvedIntensity = intensity === "expressive" ? undefined : intensity;

  const scopeAttrs: ScopeAttrs = {
    ...(resolvedTheme && { "data-theme": resolvedTheme }),
    ...(resolvedDensity && { "data-density": resolvedDensity }),
    ...(resolvedIntensity && { "data-intensity": resolvedIntensity }),
  };

  const mergedStrings = { ...defaultStrings, ...strings };

  const inner = (
    <StringsContext value={mergedStrings}>
      <ScopeContext value={scopeAttrs}>
        <div
          {...(resolvedTheme && { "data-theme": resolvedTheme })}
          {...(resolvedDensity && { "data-density": resolvedDensity })}
          {...(resolvedIntensity && { "data-intensity": resolvedIntensity })}
          style={{ display: "contents" }}
        >
          <I18nProvider locale={locale}>{children}</I18nProvider>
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
