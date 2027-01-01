# Cartridge

React components with one word for one idea, made for people and for coding agents. React Aria Components underneath, plain CSS on top.

```bash
npm install @longplay/cartridge react-aria-components @internationalized/date lucide-react
```

It needs React 19.

```tsx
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

Read `node_modules/@longplay/cartridge/llms.txt` before writing any UI. It is short: the shared words, and every component in one line. `npx cartridge docs Button Dialog` prints the props and examples of the ones you need, and `llms-full.txt` has them all. `components.json` has the same facts as data. They are generated from the source, and tests check that every example compiles.

Set a project up once:

```bash
npx cartridge init --dry-run   # says what it would write
npx cartridge init
```

It adds the MCP server to `.mcp.json`, the rules to `AGENTS.md`, a skill for Claude Code, and a check that runs after each file Claude Code changes. What you already have in those files stays.

### MCP server

`init` adds this to `.mcp.json`:

```json
{
  "mcpServers": {
    "cartridge": { "command": "npx", "args": ["--no-install", "cartridge", "mcp"] }
  }
}
```

| Tool              | What it does                                                                 |
| ----------------- | ---------------------------------------------------------------------------- |
| `find_component`  | Suggests a component from plain words                                        |
| `get_component`   | Props, defaults and examples                                                 |
| `list_components` | Everything, one line each                                                    |
| `get_guide`       | Set-up, layout, shared words, and guides to forms and theming                |
| `get_example`     | The code of a whole page to start from                                       |
| `check_code`      | Finds what is wrong in saved files or in code, and gives the code back fixed |

It runs on your machine, reads this package and the project files it is asked to check, and sends nothing anywhere.

### Command line

```bash
npx cartridge check src        # exits with 1 when something is wrong, so it works in CI
npx cartridge check --changed  # only what differs from the last commit
npx cartridge check src --fix  # puts right what can't change how the code works
npx cartridge check src --json # file, line, rule, level, message and fix
npx cartridge find "ask before deleting"
npx cartridge docs Dialog Button
npx cartridge guide Forms
npx cartridge example dashboard
```

### What the checker finds

It knows the components, not only their styling.

| Rule                | Finds                                                                             |
| ------------------- | --------------------------------------------------------------------------------- |
| `unknown-component` | Names Cartridge doesn't have, and the closest one it has                          |
| `unknown-prop`      | Props from other libraries, such as `onClick` or `helperText`, and what to use    |
| `wrong-value`       | `variant="secondary"`, and the values there are                                   |
| `missing-prop`      | Props a component can't do without                                                |
| `needs-name`        | Fields, icon buttons, pictures and tables a screen reader can't name              |
| `wrong-place`       | A `Tab` outside a `TabList`, a button in a button, a trigger with nothing to open |
| `stacked-dialog`    | A dialog on top of a dialog                                                       |
| `held-state`        | A `value` without `onChange`, or with `defaultValue`                              |
| `same-id`           | Two options with one `id`                                                         |
| `other-library`     | Radix, Material UI, shadcn and others beside Cartridge                            |
| `wrong-import`      | A chart that isn't imported from `/charts`                                        |
| `no-styling`        | `className`, `style`, hex colours and stylesheets                                 |
| `plain-html`        | `<button>`, `<table>` and other tags that have a component                        |

Two more only give advice, with `--advice`: `does-nothing` for a button without an action, and `one-main-action` for two solid buttons side by side.
