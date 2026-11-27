# Cartridge

React Aria Components library with plain CSS in cascade layers. Spec: docs/spec.md. Visual reference: docs/reference/.

## Hard rules

- Import only from `react-aria-components`. Render the RAC component as the wrapper's root so RAC contexts still work.
- Merge `className`, `style` and `children` with `composeRenderProps`. Refs are props (React 19); no `forwardRef`.
- API = RAC props + `variant` + `size` only. RAC prop names (`onPress`, `isDisabled`, `onChange(value)`). Form fields take `label`, `description`, `errorMessage`. No `as` prop, no icon props, no default exports, no `export *`.
- Style only with tokens from `src/styles/tokens.css` (prefix `--ct-`). No hex colours, no literal px for size, radius, outline or shadow in component CSS.
- All component CSS is inside `@layer cartridge.components`. Max specificity 0,2,0. No `!important`, no IDs, no inline styles except dynamic custom properties.
- State comes from RAC data attributes: `data-hovered`, `data-pressed`, `data-focus-visible`, `data-selected`, `data-disabled`, `data-invalid`, `data-pending`.
- Variants and sizes are attributes: `data-variant`, `data-size`. Controls read `--ct-control-h`, `--ct-control-px`, `--ct-control-radius`, `--ct-shadow-offset`, `--ct-icon`.
- Block shadow (`--ct-shadow`) only on pressable or floating things: buttons, menus, popovers, tooltips, dialogs. Cards, tiles and tables are flat. Shadow colour equals outline colour.
- Colour roles: primary = blue, danger = red, accent = yellow (selection), success = green. Charts use `--ct-chart-*` in fixed order, never status or role colours.
- Portalled UI (popover, modal, toast) must spread `useScopeAttrs()` so theme, density and intensity carry into the portal.
- Never rely on hover. Never use colour as the only signal.

## Definition of done

Types with TSDoc; stories for every variant, size and state in light, dark, calm, compact, touch; keyboard and name tests; axe clean; visual baselines (light, dark, 390px); changeset added.

## Commands

```bash
pnpm build        # build:js + build:css + build:fonts
pnpm lint         # eslint + stylelint
pnpm typecheck    # tsc --noEmit
pnpm test         # vitest run
pnpm storybook    # start docs app
pnpm validate:palette
```

## Ask before

Adding a prop other than variant or size, adding a dependency, changing a token value, or adding a component not in the spec.

## Phase roadmap

| Phase | Scope |
|---|---|
| 0. Bootstrap | Workspace, build, Storybook with toolbar, tokens, base, fonts, UIProvider |
| 1. Core controls | Button, IconButton, LinkButton, ToggleButton, Link, TextField, TextArea, NumberField, SearchField, Checkbox, Radio, Switch, Select, ComboBox, Tag, Badge, Card, Stripe, Spinner |
| 2. Overlays + nav | Popover, Tooltip, Menu, Dialog, Modal, Tabs, Toast, Disclosure |
| 3. Data | Table, ListBox, GridList, Tree, Calendar, DatePicker, DateRangePicker, Slider, ProgressBar, Meter, Pagination |
| 4. Charts | ChartFrame, ChartPalette, LineChart, BarChart, StackedBarChart, StatTile, Sparkline, then rest |
| 5. Adoption | Migrate Henge (finance app), then second app. Cut 1.0. |
