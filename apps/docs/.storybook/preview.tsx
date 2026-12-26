import type { Preview, Decorator } from "@storybook/react";
import { UIProvider } from "@longplay/cartridge";
import "@longplay/cartridge/styles.css";

const withProvider: Decorator = (Story, context) => {
  const { theme, density, intensity } = context.globals as {
    theme: string;
    density: string;
    intensity: string;
  };
  return (
    <UIProvider theme={theme as "light" | "dark"} density={density as "default" | "compact" | "touch"} intensity={intensity as "expressive" | "calm"}>
      {/* Storybook's page stays white, so paint the surface components sit on in an app */}
      <div style={{ background: "var(--ct-surface)", color: "var(--ct-fg)", padding: 16, minHeight: "100vh" }}><Story /></div>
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
    intensity: {
      description: "Visual intensity",
      toolbar: {
        title: "Intensity",
        icon: "paintbrush",
        items: [
          { value: "expressive", title: "Expressive" },
          { value: "calm", title: "Calm" },
        ],
        dynamicTitle: true,
      },
      defaultValue: "expressive",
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
