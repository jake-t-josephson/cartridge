import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/charts/index.ts", "src/editor/index.ts", "src/canvas/index.ts"],
  format: "esm",
  dts: true,
  clean: true,
  // One file per component, so an app only loads the ones a page uses
  unbundle: true,
  external: ["react", "react-dom", "react-aria-components"],
});
