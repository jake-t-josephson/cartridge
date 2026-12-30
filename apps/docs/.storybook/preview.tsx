import type { Preview, Decorator } from "@storybook/react";
import { type Cartridge, UIProvider } from "@longplay/cartridge";
import "@longplay/cartridge/styles.css";

const withProvider: Decorator = (Story, context) => {
  const { theme, density, cartridge, colors } = context.globals as {
    theme: string;
    density: string;
    cartridge: Cartridge;
    colors: string;
  };
  return (
    <UIProvider
      theme={theme as "light" | "dark"}
      density={density as "default" | "compact" | "touch"}
      cartridge={cartridge}
      isColorBlindSafe={colors === "color-blind"}
    >
      <div
        style={{
          background: "var(--ct-surface)",
          color: "var(--ct-fg)",
          padding: 16,
          minHeight: "100vh",
        }}
      >
        <Story />
      </div>
    </UIProvider>
  );
};

const preview: Preview = {
  decorators: [withProvider],
  globalTypes: {
    theme: {
      description: "Color scheme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
      defaultValue: "light",
    },
    density: {
      description: "Density scale",
      toolbar: {
        title: "Density",
        icon: "component",
        items: [
          { value: "default", title: "Default" },
          { value: "compact", title: "Compact" },
          { value: "touch", title: "Touch" },
        ],
        dynamicTitle: true,
      },
      defaultValue: "default",
    },
    cartridge: {
      description: "Style",
      toolbar: {
        title: "Cartridge",
        icon: "paintbrush",
        items: ["classic", "modern", "handheld"],
        dynamicTitle: true,
      },
      defaultValue: "classic",
    },
    colors: {
      description: "Colours",
      toolbar: {
        title: "Colours",
        icon: "eye",
        items: ["default", "color-blind"],
        dynamicTitle: true,
      },
      defaultValue: "default",
    },
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      config: {
        rules: [{ id: "color-contrast", enabled: true }],
      },
    },
  },
};

export default preview;
