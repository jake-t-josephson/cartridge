# Cartridge

React Aria Components library with plain CSS in cascade layers. How to use the components: `packages/cartridge/llms.txt` and `llms-full.txt` (generated). Built for agents first: one word for one idea, everywhere.

## Hard rules

- Import only from `react-aria-components`. Render the RAC component as the wrapper's root so RAC contexts still work.
- Merge `className`, `style` and `children` with `composeRenderProps`. Refs are props (React 19); no `forwardRef`.
- API = RAC props + the vocabulary below. RAC prop names (`onPress`, `isDisabled`, `onChange(value)`). Form fields take `label`, `description`, `errorMessage`. No `as` prop, no icon props, no default exports, no `export *`.
- Style only with tokens from `src/styles/tokens.css` (prefix `--ct-`). No hex colours, no literal px for size, radius, outline or shadow in component CSS.
- All component CSS is inside `@layer cartridge.components`. Max specificity 0,2,0. No `!important`, no IDs, no inline styles except dynamic custom properties.
- State comes from RAC data attributes: `data-hovered`, `data-pressed`, `data-focus-visible`, `data-selected`, `data-disabled`, `data-invalid`, `data-pending`.
- Tones, variants and sizes are attributes: `data-tone`, `data-variant`, `data-size`. Colour a tone with `--ct-tone-fill`, `--ct-tone-on-fill` and `--ct-tone-text`. Controls read `--ct-control-h`, `--ct-control-px`, `--ct-control-radius`, `--ct-shadow-offset`, `--ct-icon`.
- A thick bottom edge means pressable: use `press.css`. `--ct-shadow` is only for floating things: menus, popovers, tooltips, dialogs. Cards, tiles and tables use `--ct-box`; what you type in uses `--ct-field`.
- A cartridge (`cartridges.css`) is a style. It only changes tokens, never layout, wording or behaviour. After any colour change run `node scripts/colors.mjs`; `colors.test.ts` checks every cartridge in light, dark and colour-blind.
- Colour roles: primary = blue, danger = red, accent = yellow (selection), success = green. Charts use `--ct-chart-*` in fixed order, never status or role colours.
- Portalled UI (popover, modal, toast) must spread `useScopeAttrs()` so theme, density, cartridge and colours carry into the portal.
- Never rely on hover. Never use colour as the only signal.

## Vocabulary

Types live in `src/vocabulary.ts`. `src/guide.test.ts` enforces this list.

- `tone` is meaning: neutral, info, success, warning, danger. `variant` is strength: solid, outline, ghost, link. Never mix them.
- `size` is sm, md, lg. Only Avatar adds xs and xl.
- `gap` is space: none, xs, sm, md, lg, xl. `title`, `description` and `actions` make a heading; `detail` is a short value on the right of a title.
- Hold a value with `value`, `defaultValue` and `onChange`; rows with `selectedKeys`, `defaultSelectedKeys` and `onSelectionChange`; open or shut with `isOpen`, `defaultOpen` and `onOpenChange`. Several values are an array, with `selectionMode="multiple"`.
- Parts of an item: `title` or `label`, `detail`, `description`, `picture`. `xLabel` names a button and `onX` is what it does. `onCreate` makes something new. `format…` turns a value into words.
- `isVirtualized`, `onLoadMore` and `isPending` are the same on every list that can be long.
- `placement` is where. Not side, not position.
- On/off props start with `is`, `show` or `allows`.
- One component per idea. Add a variant before adding a component: a drawer is `Dialog` with a `placement`, a stacked chart is `BarChart` with a `layout`.
- Lists take `items` with a render function as well as children, so don't narrow `children` to `ReactNode`.
- Spread the rest of the props and accept `ref` and `className` on anything with an element.
- Every export has TSDoc: when to use it, what to use instead, and an `@example` that type-checks.

After changing a component, run `pnpm guide` to rewrite `llms.txt`, `llms-full.txt`, `components.json` and `props.json`, and commit what it writes. Run `pnpm format` before committing.

No comments besides TSDoc on exports and props. Reasons go in `docs/how-it-works.md`.

`examples/` holds whole pages and `guides/` longer explanations. Both ship with the package, and the MCP server and `npx cartridge` hand them out. Give an example one job and one line above it saying what it shows.

`agent/` holds the MCP server, the checker and the `cartridge` command. They read the generated files, so a new prop shows up there by itself. Keep them free of dependencies. `skills/` has the skill that `npx cartridge init` copies into a project.

## Definition of done

Types with TSDoc; stories for every variant, size and state in light, dark, modern, handheld, colour-blind, compact, touch; keyboard and name tests; axe clean; visual baselines (light, dark, 390px); changeset added.

## Commands

```bash
pnpm build        # build:js + build:css + build:fonts
pnpm lint         # eslint + stylelint
pnpm typecheck    # tsc --noEmit
pnpm test         # vitest run
pnpm storybook    # start docs app
pnpm validate:palette
pnpm --filter @longplay/cartridge guide   # rewrite the guide files
```

## Ask before

Adding a word to the vocabulary, a prop React Aria does not have, adding a dependency, changing a token value, or adding a component.

## Phase roadmap

| Phase              | Scope                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0. Bootstrap       | Workspace, build, Storybook with toolbar, tokens, base, fonts, UIProvider                                                                               |
| 1. Core controls   | Button, ToggleButton, Link, TextField, TextArea, NumberField, SearchField, Checkbox, Radio, Switch, Select, ComboBox, Tag, Badge, Card, Stripe, Spinner |
| 2. Overlays + nav  | Popover, Tooltip, Menu, Dialog, Tabs, Toast, Disclosure                                                                                                 |
| 3. Data            | Table, ListBox, GridList, Tree, Calendar, Schedule, ScheduleMonth, DatePicker, DateRangePicker, Slider, ProgressBar, Meter, Pagination                  |
| 4. Charts          | ChartFrame, ChartPalette, LineChart, BarChart, Sparkline, DonutChart, BarList, WaterfallChart, Treemap, CalendarHeatmap                                 |
| 5. Layout + agents | Page, Section, Stack, Grid, Text, Stat, DescriptionList, EmptyState, ColorSwatch, AppShell, Sidebar; MCP server and checker                             |
| 6. Adoption        | Migrate Henge (finance app), then second app. Cut 1.0.                                                                                                  |
