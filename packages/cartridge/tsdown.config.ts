import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/charts/index.ts"],
  format: "esm",
  dts: true,
  clean: true,
  external: ["react", "react-dom", "react-aria-components"],
});
