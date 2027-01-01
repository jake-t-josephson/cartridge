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
    const pkgSrc = path.resolve(configDir, "../../../packages/cartridge/src");
    const existing = Array.isArray(viteConfig.resolve?.alias)
      ? viteConfig.resolve.alias
      : Object.entries(viteConfig.resolve?.alias ?? {}).map(([find, replacement]) => ({
          find,
          replacement,
        }));

    viteConfig.resolve ??= {};
    viteConfig.resolve.alias = [
      {
        find: "@longplay/cartridge/styles.css",
        replacement: path.join(pkgSrc, "styles/index.css"),
      },
      {
        find: "@longplay/cartridge/tokens.css",
        replacement: path.join(pkgSrc, "styles/tokens.css"),
      },
      {
        find: "@longplay/cartridge/fonts.css",
        replacement: path.join(pkgSrc, "styles/fonts.css"),
      },
      {
        find: "@longplay/cartridge/charts",
        replacement: path.join(pkgSrc, "charts/index.ts"),
      },
      {
        find: "@longplay/cartridge/editor",
        replacement: path.join(pkgSrc, "editor/index.ts"),
      },
      {
        find: "@longplay/cartridge/screen",
        replacement: path.join(pkgSrc, "screen/index.ts"),
      },
      { find: "@longplay/cartridge", replacement: path.join(pkgSrc, "index.ts") },
      ...existing,
    ];

    if (process.env.NODE_ENV === "production") {
      viteConfig.base = "/cartridge/";
    }

    return viteConfig;
  },
};

export default config;
