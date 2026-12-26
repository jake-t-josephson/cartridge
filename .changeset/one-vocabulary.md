---
"@longplay/cartridge": minor
---

One vocabulary for every component, and a guide for coding agents in `llms.txt` and `components.json`.

**Renamed**

- `IconButton` is `<Button isIconOnly>` and `LinkButton` is `<Button href>`.
- `Button`, `Badge`, `Alert`, `AlertDialog` and toasts take `tone` for meaning: neutral, info, success, warning, danger. Buttons take neutral and danger. `variant="danger"` is now `tone="danger"`; `critical` and `serious` are `danger`.
- `Card`: `stripe` is `showStripe`, `padded` is `isPadded`. `Table`: `striped` is `isStriped`, `borderless` is `isBorderless`. `Popover`: `arrow` is `showArrow`.
- `Link`: `variant="muted"` is `isQuiet`. `variant="nav"` is gone; use `NavigationMenuItem`.
- `ToastRegion`: `position="bottom-end"` is `placement="bottom end"`. `Pagination`: `onPageChange` is `onChange`, `siblings` is `maxPages`.
- Charts: `area` is `showArea`, `dashed` is `isDashed`, and `label` is required.

**Merged**

- `Modal`, `Drawer` and `Dialog` are one `Dialog` with a required `title` and a `placement`. `PopoverTrigger` and `DrawerTrigger` are `DialogTrigger`.
- `SelectItem` and `ComboBoxItem` are `ListBoxItem`. `MenubarItem` is `MenuItem`. `MenuSeparator` and `MenubarSeparator` are `Separator`.
- `RangeSlider` is `Slider` with two numbers. `StackedBarChart` and `ComboChart` are `BarChart` with `layout` and `line`.
- `TagGroup` and `Disclosure` include their list and panel, so `TagList` and `DisclosurePanel` are gone.

**Removed**

- `HoverCard`, which did not work on touch screens. Use `Popover`.
- `Slider`'s `errorMessage`, which was never shown, and `useToast` and the `queue` prop. Use `toastQueue`.

**Changed**

- `Meter` no longer turns yellow or red by itself. Set `tone`.
- `ProgressBar` shows its value unless `showValue={false}`.

**Fixed**

- `Table` with selection or dragging no longer crashes, and shows its checkboxes.
- `ContextMenu` shows its items. `AlertDialog` confirms once, and stays open with a message when the action fails.
- Toasts wait while pointed at or focused. Icon buttons show a spinner while pending. Tags have a real remove button.
- `Calendar` no longer draws a single day as part of a range. `Pagination` keeps to its page limit.
- `ref`, `className` and other props work on every component that has an element, and lists accept `items` with a function.
- `react-aria-components` 1.22 or later is now required.

Shipped as one file per component, so an app only loads the ones a page uses.

**Cartridges**

- `UIProvider` takes `cartridge`: classic, modern or handheld. It replaces `intensity`.
- `isColorBlindSafe` swaps green and red for blue-green and orange.
- Every colour pair is tested for contrast. Green text on the page colour and two chart colours are darker.

**New:** `ColorSwatchPicker`, `NavigationMenu orientation="vertical"` for sidebars, `NumberField showSteppers={false}`, and `Tabs orientation="vertical"` now looks right.

**Easier to use**

- Everything you press reacts when you point at it and sinks when you press it. The styles live in `press.css`.
- Fields are white (sunk in dark mode) and flat, so they no longer look like buttons.
- Cards, tables, lists and other boxes have a thin, soft border: `--ct-box` and `--ct-box-w`.

**One way to do each thing**

- `ButtonGroup` and `ToggleGroup` take `size` for every button inside, and `ButtonGroup` takes `variant` (outline by default). They share one stylesheet.
- `ToggleButton` takes `isIconOnly`, and only the outline and ghost variants.
- `ListBox`, `Select`, `ComboBox`, `Menu`, `GridList` and `Tree` share one row style. A selected row is a light tint with a tick or a checkbox.
- `placement` takes eight sides on everything that opens beside something, instead of 22.
- `ContextMenu` and `Menubar` live with `Menu`. `MenuTrigger` no longer takes `trigger`.
- `Link` needs an `href`. `Pagination` uses `Button`.
- The guide lists each option's default.

**Whole pages without CSS**

- New: `AppShell` with `Sidebar`, `Page`, `Section`, `Stack`, `Grid`, `Text`, `Stat`, `DescriptionList`, `EmptyState` and `ColorSwatch`.
- `Card` takes `title`, `description` and `actions`. `Page`, `Section` and `EmptyState` use the same names.
- `StatTile` is gone. Use `Stat` in a `Card`, with a `Sparkline` inside if you want one.
- `GridList` takes `isDivided`, and `GridListSection` groups its rows. With `selectionBehavior="replace"` a picked row is tinted without a tick.
- `Disclosure` takes `detail` and `isPadded`. `TagGroup` takes `variant="ghost"` and `isWrapped`.
- `UIProvider isPrivate` blurs everything marked `isSensitive`.
- A neutral `Badge` is a soft fill instead of a thick outline.

- `AppShell` takes `bottomBar`: a `NavigationMenu` that replaces the sidebar on a phone. It keeps clear of the phone's own bars.
- New: `TitleBar`, the top bar on a phone, with the page's title and a link one level up.
- Text boxes use 16px letters on touch screens, so an iPhone doesn't zoom in on them.
- `CalendarHeatmap` days look like Cartridge. `onAction` makes days with an amount keys to press, and `showValue` hides the numbers.
- A `NavigationMenu` panel closes after a link in it is pressed.

**For coding agents**

- `npx cartridge mcp` is an MCP server: find a component, read its props, and check code against the real ones.
- `npx cartridge check src` does the same check from the command line.
