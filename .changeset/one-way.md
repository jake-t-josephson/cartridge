---
"@longplay/cartridge": minor
---

One way to hold a value, pick rows and open things, in every component. Tests enforce it, and `npx cartridge check` points from each old name to the new one.

**Renamed**

- `Select`, `ComboBox` and `ToggleGroup` hold what is chosen with `value`, `defaultValue` and `onChange`. With `selectionMode="multiple"` the value is an array.
- `Pagination`: `page` is `value`. It also keeps its own page with `defaultValue`.
- `CommandMenu`: `search` is `inputValue` and `onSearchChange` is `onInputChange`.
- `AlertDialog`: no `trigger`. Put it in a `DialogTrigger` with its button, like `Dialog`.
- `BarList`: `detail` is `formatDetail`. `CalendarHeatmap`: `values` is `data`.
- `Schedule`: `onAdd` is `onCreate`, and an item's `image` is `picture`. `Timeline`: `name` is `title`, on items and marks.

**New**

- `TimeField`, for a time of day.
- `Select` and `ComboBox` pick several with `selectionMode="multiple"`.
- Toasts take a button: `actionLabel` and `onAction`, such as Undo.
- `GridList`, `ListBox`, `Table` and `Tree` take `isVirtualized` for thousands of rows, and lists take `onLoadMore` and `isPending` for rows that arrive in parts.
- `TextArea` takes `size`, `BarChart` takes `defaultSelectedKey`, and lists, `Select`, `ComboBox` and `TagGroup` take `dependencies`.
- Six whole pages in `examples`, and guides to forms and theming. Agents get them with `get_example` and `get_guide`, people with `npx cartridge example` and `npx cartridge guide`.

**Fixed**

- The days of a `Schedule` can be scrolled with the keyboard.
- Every prop has a description.

New for code and agents: `CodeBlock`, `Diff`, `DiffList`, `Markdown`, `Chat`, `ChatMessage`, `ChatInput` and `ChatStep`, `HtmlContent` for an email, and `DocumentDiff` with `hasPageChanges` in `/editor`. Two more whole pages: `agent-chat` and `review`. `reviewChanges` splits a suggestion for a page into changes that can each be used or left out, and `DocumentDiff` takes `allowsWebImages`.
