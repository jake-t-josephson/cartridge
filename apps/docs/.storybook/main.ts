import type { StorybookConfig } from "@storybook/react-vite";
import path from "node:path";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    "@storybook/addon-a11y",
    "@storybook/addon-interactions",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {
    autodocs: "tag",
  },
  viteFinal: async (viteConfig, { configDir }) => {
    // Resolve cartridge from source — avoids needing a dist build in CI
    // configDir is .storybook/, so ../../../packages/cartridge/src
    const pkgSrc = path.resolve(configDir, "../../../packages/cartridge/src");
    viteConfig.resolve ??= {};
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias as Record<string, string>),
      "@jake-t-josephson/cartridge/charts": path.join(pkgSrc, "charts/index.ts"),
      "@jake-t-josephson/cartridge": path.join(pkgSrc, "index.ts"),
    };

    // GitHub Pages serves from /cartridge/
    if (process.env.NODE_ENV === "production") {
      viteConfig.base = "/cartridge/";
    }

    return viteConfig;
  },
};

export default config;
