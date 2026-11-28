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
    // Resolve cartridge from source — avoids needing a dist build in CI.
    // configDir is .storybook/, cartridge src is ../../../packages/cartridge/src.
    // Subpath aliases must come BEFORE the main entry alias or Vite will
    // append the subpath suffix onto the aliased file path (e.g. index.ts/styles.css).
    const pkgSrc = path.resolve(configDir, "../../../packages/cartridge/src");
    const existing = Array.isArray(viteConfig.resolve?.alias)
      ? viteConfig.resolve.alias
      : Object.entries(viteConfig.resolve?.alias ?? {}).map(([find, replacement]) => ({
          find,
          replacement,
        }));

    viteConfig.resolve ??= {};
    viteConfig.resolve.alias = [
      { find: "@jake-t-josephson/cartridge/styles.css", replacement: path.join(pkgSrc, "styles/index.css") },
      { find: "@jake-t-josephson/cartridge/tokens.css", replacement: path.join(pkgSrc, "styles/tokens.css") },
      { find: "@jake-t-josephson/cartridge/fonts.css",  replacement: path.join(pkgSrc, "styles/fonts.css") },
      { find: "@jake-t-josephson/cartridge/charts",     replacement: path.join(pkgSrc, "charts/index.ts") },
      { find: "@jake-t-josephson/cartridge",            replacement: path.join(pkgSrc, "index.ts") },
      ...existing,
    ];

    // GitHub Pages serves from /cartridge/
    if (process.env.NODE_ENV === "production") {
      viteConfig.base = "/cartridge/";
    }

    return viteConfig;
  },
};

export default config;
