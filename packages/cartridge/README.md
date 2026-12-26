# Cartridge

React components for Longplay apps: React Aria Components underneath, plain CSS on top.

```bash
npm install @longplay/cartridge react-aria-components
```

```tsx
import "@longplay/cartridge/fonts.css";
import "@longplay/cartridge/tokens.css";
import "@longplay/cartridge/styles.css";
import { Button, UIProvider } from "@longplay/cartridge";

export function App() {
  return (
    <UIProvider>
      <Button onPress={() => console.log("saved")}>Save</Button>
    </UIProvider>
  );
}
```

Charts are separate, so apps without them stay small. They also need the `@visx/*`, `d3-format` and `d3-time-format` packages listed in `peerDependencies`.

```tsx
import { BarChart } from "@longplay/cartridge/charts";
```

## For coding agents

Read `node_modules/@longplay/cartridge/llms.txt` before writing any UI. It covers every component: when to use it, its props and a working example. `components.json` has the same facts as data. In your project's `CLAUDE.md` or `AGENTS.md`, add:

> Build all UI from `@longplay/cartridge`. Read `node_modules/@longplay/cartridge/llms.txt` first.

Both files are generated from the source, and tests check that every example compiles.
