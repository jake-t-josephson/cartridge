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

Read `node_modules/@longplay/cartridge/llms.txt` before writing any UI. It is short: the shared words, and every component in one line. `npx cartridge docs Button Dialog` prints the props and examples of the ones you need, and `llms-full.txt` has them all. `components.json` has the same facts as data. In your project's `CLAUDE.md` or `AGENTS.md`, add:

> Build all UI from `@longplay/cartridge`. Read `node_modules/@longplay/cartridge/llms.txt` first.

They are generated from the source, and tests check that every example compiles.

### MCP server

Add this to `.mcp.json` in your project:

```json
{
  "mcpServers": {
    "cartridge": { "command": "npx", "args": ["cartridge", "mcp"] }
  }
}
```

| Tool              | What it does                                                                  |
| ----------------- | ----------------------------------------------------------------------------- |
| `find_component`  | Suggests a component from plain words                                         |
| `get_component`   | Props, defaults and examples                                                  |
| `list_components` | Everything, one line each                                                     |
| `get_guide`       | Set-up, layout, shared words, and guides to forms and theming                 |
| `get_example`     | The code of a whole page to start from                                        |
| `check_code`      | Finds wrong components, props and values, and plain HTML that has a component |

It runs on your machine, reads only the files in this package and sends nothing anywhere.

### Command line

```bash
npx cartridge check src        # exits with 1 when something is wrong, so it works in CI
npx cartridge find "ask before deleting"
npx cartridge docs Dialog Button
npx cartridge guide Forms
npx cartridge example dashboard
```
