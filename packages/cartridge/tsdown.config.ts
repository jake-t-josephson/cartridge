import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/charts/index.ts",
    "src/editor/index.ts",
    "src/canvas/index.ts",
  ],
  format: "esm",
  dts: true,
  clean: true,
  // One file per component, so an app only loads the ones a page uses
  unbundle: true,
  // Every file uses hooks or events, so frameworks with server components load it in the browser
  banner: { js: '"use client";' },
  external: ["react", "react-dom", "react-aria-components"],
});
