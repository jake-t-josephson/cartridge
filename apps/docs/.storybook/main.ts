import type { StorybookConfig } from "@storybook/react-vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgSrc = path.resolve(__dirname, "../../../packages/cartridge/src");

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
  viteFinal: async (config) => {
    // Resolve cartridge directly from source so Storybook never needs a dist build
    config.resolve ??= {};
    config.resolve.alias = {
      ...(config.resolve.alias as Record<string, string>),
      "@jake-t-josephson/cartridge/charts": path.join(pkgSrc, "charts/index.ts"),
      "@jake-t-josephson/cartridge": path.join(pkgSrc, "index.ts"),
    };

    // GitHub Pages serves from /cartridge/ — Vite must know the sub-path
    if (process.env.NODE_ENV === "production") {
      config.base = "/cartridge/";
    }

    return config;
  },
};

export default config;
