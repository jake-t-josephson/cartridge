import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/charts/index.ts",
    "src/editor/index.ts",
    "src/canvas/index.ts",
    "src/screen/index.ts",
  ],
  format: "esm",
  dts: true,
  clean: true,
  // One file per component, so an app only loads the ones a page uses
  unbundle: true,
  // Files with hooks or JSX load in the browser. Plain functions, such as toMarkdown, also run on a server
  plugins: [
    {
      name: "use-client",
      renderChunk: (code) =>
        /\buse[A-Z]\w*\(|createContext|jsx-runtime/.test(code)
          ? `"use client";\n${code}`
          : null,
    },
  ],
  external: ["react", "react-dom", "react-aria-components"],
});
