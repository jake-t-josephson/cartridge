# How it works, and why

The code has few comments. TSDoc on exported components and props stays, because `scripts/guide.mjs` turns it into the guide agents read. `tokens.css` keeps its notes, because it is the reference for every token. Everything else worth knowing is here.

## Rules the tests enforce

`guide.test.ts` and `colors.test.ts` keep Cartridge predictable. If one fails, fix the component or the colour, not the rule.

- Only charts and `ColorSwatch` take a colour. Everything else takes a `tone`.
- `scripts/colors.mjs` works out every colour for each cartridge, theme and colour-blind setting and checks the contrast. Run it for the full report.
- The guide files are generated. Run `pnpm guide` after changing a component.

- **One way to do each thing.** A component holds its value with `value`, its rows with `selectedKeys` or its state with `isOpen`, never a mix. An agent that has used one component then guesses the next one right. The few exceptions are named in `guide.test.ts`, each with its reason.
- **Item shapes** use `title` or `label`, `detail`, `description` and `picture`. `image` on a `GridListItem` is different: it's an address, not something drawn.
- **Old names** are listed in `agent/check.mjs`, so the checker points to the new one.
- **Page examples and guides** are run, type-checked and passed through the checker. An example that agents copy has to be right.

- **Every component at once.** `conformance.test.tsx` gives each one a class, a `data-` attribute and a ref, and checks they arrive. `server.test.tsx` renders every example without a browser. `rules.test.ts` reads the CSS for raw colours, left and right, `!important`, and movement that can't stop. A new component is checked by itself, as soon as it has an example.
- **Two guides for agents.** `llms.txt` names every component in one line and is short enough to read first. `llms-full.txt` has every prop, and the MCP server and `npx cartridge docs` read from it.
- **The checker** (`agent/parse.mjs`) reads JSX by itself, so it needs no packages. It skips comments, strings and templates, and always ends, also on half a file.
- **The checker only speaks up when it's sure** (`agent/tree.mjs`). A false alarm teaches an agent to ignore it. A part such as `GridListCell` may stand in a component of its own, so it's only wrong when everything around it is known and a page or dialog closes it off. A list's own items, such as `Tab`, must sit directly in their list, because React Aria reads them there. What isn't certain is advice, and never fails.
- **`src/agent-mistakes.ts`** has the mistakes agents make, each with the one rule that should find it. Found a new one? Add it there first.
- **`--fix` only does what can't change how the code works.** `onClick` is renamed when its function takes nothing, because `onPress` gives another event.
- **The hook never changes a file.** The agent still has the old text in mind, and its next change would fail.

- **Apps have no CSS.** `cartridge check` reads stylesheets too and only lets them set `--ct-` tokens. Whatever a page is missing goes into a component here, so the next page has it as well. `guides/shells.md` names a shell for each kind of page, and each has a page in `examples`.

## Styles

- **Cartridge resets the browser's own styles** (`base.css`), so apps need no reset and look the same with or without Tailwind. The last step, hiding `[hidden]`, is in the `touch` layer, because it has to win over a component's `display`.
- **The focus ring** is in `base.css` too, on what React Aria marks with `data-focus-visible` and on plain elements the browser marks. A component that needs another shape sets its own.
- **Cartridges** (`cartridges.css`) only change tokens, never layout. Tokens built from other tokens are declared again for each one, so a provider inside another still works.
- **Pressing** (`press.css`): a thick bottom edge means "press me". What you type in is sunk. The pointer stays on a button after it sinks, so a press on its top edge still counts.
- **Tone** (`tone.css`): components set `data-tone` and read three variables.
- **Rows** (`rows.css`) give ListBox, Select, ComboBox, Menu, GridList and Tree one look. A picked row is a tint in GridList and Tree, so badges and muted text stay readable. In lists you pick from it is bold with a tick on the right, and grey only shows where you are. Space for the tick is always there, so labels don't move. An item with `isNested` is indented by its words, not its row, so the highlight stays full width and the icons line up under the parent's words.
- `index.css` imports in a fixed order. Don't reorder it.
- Resets have no specificity, so apps can override them without `!important`.
- Every state that uses colour also uses something else: an icon, a weight or a stripe.
- Cards are flat. Rows in an unpadded card reach its edges, because the card is already the box.
- `isPrivate` on the provider blurs `.ct-sensitive`. Pointing at an amount makes it a little clearer.

## Components

- **Alert dialog:** has to be answered with one of its own buttons. An error in `onAction` keeps it open and still reaches the app's error logging.
- **Long lists** (`utils/long-list.tsx`): only `isVirtualized` turns it on, because rows then stand by themselves: the browser can't search the ones out of view, and dividers go by row number instead of neighbours. React Aria ignores presses for 0.3 seconds after scrolling.
- **Loading more** (`utils/use-load-more.ts`) is our own. React Aria measures against the nearest box that could scroll, even one that is as tall as its content, so a list on a scrolling page would load everything at once. A load that brought nothing is only tried again when people scroll.
- **Alert dialog in a trigger** leaves `isOpen` to the trigger. Passing both makes React Aria warn.
- **Toast:** both live regions stay mounted. One that arrives with its message is often not read out. The region has React Aria's top-layer mark, so a dialog neither hides it nor closes when you press Undo. The keyboard can't Tab out of a dialog, so F6 goes to the toasts and back.
- **`onOpenChange` in a trigger** (`utils/use-open-change.ts`): React Aria only tells the trigger, so overlays watch it and run their own too.
- **A dialog's header stays** while its content scrolls, so its name, Back and close are always there. `scroll-padding` keeps a focused field from ending up under it. A `picture` scrolls along, because it takes too much room.
- **A dialog's `picture`** sits inside its header, so on a phone it can be dragged down to close like the rest of the header. The close button gets its own background there, because a picture can have any colour.
- **A plain `NumberField`** (`variant="ghost"`) shows a dash when empty, or nobody could see that there is something to press. In a numeric table cell its digits line up with the heading; the space for its focus ring hangs outside. Text in a field is 16px or more on touch screens, or an iPhone zooms in, so its size goes through `--ct-field-text`.
- **While a form or question saves** its dialog can't be closed in any way, or nobody would see that it failed.
- **Focus goes back** (`utils/use-return-focus.ts`) to the row it came from when a side panel or action bar goes away. A dialog that changes in steps takes the focus itself when what had it is gone, or Escape would stop working.
- **A field's error holds still while a button is pressed.** Leaving a field checks it, and that happens between pressing and letting go. If the error went away right then, the button would move and the press would miss it. `useHeld` waits until the press is over.
- **Secondary table columns on a phone** are the same cells, moved under the name with a grid, not copies. Keyboard, selection and buttons in them keep working. Their headings are hidden from view only, so a screen reader still says them. A virtualized table has rows of one height, so it leaves its columns alone.
- **A page's toolbar** has the color of what it stands on, `--ct-page`, which `AppShell` sets. Otherwise it's a band across the page in Modern.
- **Submenus on a phone** take the place of the menu they came from, because there is no room beside it. From a menu with a search box, which is a drawer there, a submenu is that drawer's next step. Searching looks through the submenus too, and shows what it finds under the name of each.
- **Menu search** (`searchLabel`): the menu keeps its size while you type, so it doesn't jump to the other side of its button. On touch the search box waits for a tap, because the keyboard would cover the list. React Aria marks the first match only half a second after typing, so `pressFirstMatch` takes Enter until then, and keeps it from picking twice. Escape never clears what was picked: React Aria's default would save an empty selection.
- **Context menu:** a `MenuTrigger` around a button nobody sees, which stands where the pointer was.
- **Title bar:** `AppShell` shows it on a phone only, and `Page` hides its own title under it there. Both are in the page, so the test for one heading leaves the bar's out.
- **Preview:** a `Page` in it is a `div`, because a screen reader expects one `main`. Without a frame it is the one element it always was. In a frame, a new wide component goes in the lists in `preview.css`, or it shows as narrow as its words.
- **Scroll area:** can be focused, so the keyboard can scroll it.
- **Arrows on popovers and tooltips** are drawn pointing down. Turn the svg, not its wrapper, which React Aria positions.
- **Tree:** `--tree-item-level` starts at 1. `data-has-child-items` is only there when true.
- **Tree rows** have a `gridcell` from React Aria between the item and its content, so `>` never matches there. A nested `Collection` or fragment counts as rows, not as content.
- **Hold to pick** finds the row by the text of its key, because an attribute turns the number 2 into "2".
- **An item in a schedule** is only a button when pressing it does something. A second press on the same hour within 0.4 seconds is a double click and makes nothing.
- **Boards** only take cards from themselves: the kind of data a card carries has the board's id in it.
- **Schedules:** 00:00 as an end is the end of the day before. Weeks start and times are written as the language does. `onCreate` after a drag is ignored only for a pointer, so a screen reader can still press the hour.
- **High contrast mode** drops backgrounds, so what is only a background (bars, swatches, marks, today) opts out of it there.
- **Breadcrumbs:** the current page's link is disabled but isn't faded, because it isn't unavailable.
- **Focus in a field** is a full-strength ring as thin as the outline. React Aria marks the input or its group as focused, never the field, and `handheld` has one colour for outline and focus, so a border that only changes colour shows nothing. `field.test.tsx` checks that the selectors match.
- **`Select` shows the picked item itself**, so an icon in the list is in the field too. With several picked it lists their `textValue`s. `searchLabel` uses the same box as `Menu` (`utils/list-search.tsx`), but stays a popover on a phone: React Aria reads a Select's items from inside its popover, which a drawer would hide.
- **`FieldRows`** takes the box off a field by setting the field's own tokens, such as `--ct-outline-w`, to nothing inside the row, so every state of every field follows without rules of its own. The row's line shows the focus and the error instead, thicker as well as in color. A Select's line only shows it to people who use the keyboard: after a tap nothing is being typed there, so a colored line would only be noise. Its field has no grey behind it either, because the words have no padding to sit in.
- **Tags in a combo box** remember their words, because a list you filter yourself no longer has the items that were picked.
- **Making something new in a combo box** waits until React Aria has closed the list. Closing gives `onChange` what was picked before, which would take the new one away again.
- **Resizing columns** is off on a phone. The container React Aria needs for it sets every width in pixels, so nothing would tuck under the name there.
- **A pinned column** has the table's own colour under the row's tint (`--ct-table-tint`), or what scrolls beneath it would show through.
- **A table footer's rows** keep empty cells where the checkbox and the handle are, so its totals stay under their columns.
- **The month and year of a calendar** are the browser's own menus, because a phone shows 120 years better in its own wheel than in ours.
- **A file field on a touch screen** is only its button, because nothing can be dropped there.
- **`Steps` takes what each step is from you** (`isDone`, `isCurrent`, `isPending`) instead of counting, because in an agent's plan a later step can finish first.
- **Colour picker:** nothing picked is see-through black. React Aria would otherwise start with black, which then can't be picked.
- **Enter in a menu's search** stops there after picking the first match. React Aria would pick it again.
- **A busy button** keeps its words, unseen, so its name and width stay the same.
- **Nested providers** keep what the outer one set.

## Charts

- Targets are as tall as the plot, so a short bar is as easy to hit as a tall one.
- What the arrow keys read out is always mounted, or the first value is missed. Escape with nothing open is left to the dialog around the chart.
- Every value is also in a hidden list, because a screen reader on a phone has no arrow keys. It goes away while someone reads the chart.
- The calendar heatmap uses a square root, so one rent payment doesn't wash out every other day. Colour is capped at 40%, the most that keeps the numbers readable in every cartridge.
- The donut never folds a single slice into "Other", which would only hide its name.
- What isn't a finite number is a gap, in every chart. It never counts as zero, or one missing day would undo `isZoomed`.
- Charts are drawn from left to right in every language, like their axes.
- A scatter chart is read from left to right with the arrow keys, and the pointer finds the nearest dot, so small dots are as easy to hit as big ones.
- There is no gauge, funnel or pie: `Meter shape="ring"`, `BarList` and `DonutChart` say the same and read better.
- Waterfall steps are told apart by position, because two may share a name.

## Code, diffs and chat

- **No packages of their own.** `utils/diff.ts` finds the fewest changes between two lists (Myers), `utils/highlight.ts` colours common languages with patterns, and `components/markdown/read-markdown.ts` reads Markdown. A real parser would colour more languages, but weighs far more.
- **`Markdown` never trusts its text.** HTML stays text, only web, mail, phone and own addresses become links, and images are links too: loading one could send what's in an agent's answer to someone else.
- **`HtmlContent` never trusts its HTML.** It sits in a sandboxed frame without scripts or forms, its own rules let nothing load, and what could run or load is taken out as well. It keeps the page's origin only so its height can be measured, which is safe because nothing in it runs. Never add `allow-scripts` there.
- **It reads half-written Markdown,** so an answer can grow on screen. An open code block runs to the end.
- **`DocumentDiff` makes one page out of two** (`editor/merge.ts`) and lets the editor draw it, so every block looks as it does while writing. The changes are decorations and never part of the page. A test makes random pages and checks that taking out one side always gives the other.
- **Blocks that are alike are compared word by word,** the others count as replaced. A table with other columns is replaced as a whole.
- **`Chat` follows new messages only when you're at the end.** Sending goes to the end again.
- **`ChatStep` covers what an agent thinks, does and asks.** With `onApprove` it waits, and is open so people see what they say yes to.
- **`reviewChanges` compares three pages:** the one a suggestion started from, the suggestion, and the page as it is now. Lists, tables, callouts and toggles are compared inside, so ticking one task doesn't get in the way of another. A paragraph changed on both sides is marked, never mixed.
- **A mixed page has to fit the editor's rules.** When both sides' changes together would leave a list without lines or a toggle with two titles, one side is used and the change is marked instead.
- **Going to Markdown, words keep their meaning** (`editor/markdown-text.ts`). A line that starts with `# ` or `2026. ` is marked before it is written and escaped after, so it comes back as the same words. Coming back, `tidy` moves blocks out of places the editor doesn't allow, because it would open such a page empty.
- **A page with blocks the editor doesn't know opens as plain words** (`editor/schema.ts`). Tiptap would show an empty page, and the next letter typed would save that.
- **An image that was saved always lands on the page.** If its place is gone it goes where the cursor is. It is its own step to undo.
- **A `ChatStep` answer runs once.** A second press within half a second is the same press, and a failed answer can be given again.
- **`HtmlContent` turns heights like `100vh` into `auto`.** The frame is as tall as its content, so such content would grow for ever.
- **`Editor` and `Canvas` are an empty shell on a server,** because both have to measure. `utils/use-is-browser.ts` keeps the first render the same on both sides.
- **Dark canvas notes hold less colour than light ones,** so their words keep a contrast of 4.5 in every cartridge.

## Screens written by agents

- **An agent's screen is data, never code.** `checkScreen` refuses what it doesn't know, so a new prop on a component isn't open to agents until it is added to `screen/parts.tsx`. The parts use the components' own prop names, so an agent that knows one knows both.
- **Addresses stay inside the app.** A link to another site could carry what's on the screen in its address. `Markdown` may hold web links, because they show where they go and load nothing.
- **A button says its action's `title`, or what the app's `formatTitle` makes of the input.** With its own words, an agent could write "Close" on a button that deletes something. An input `formatTitle` can't name, such as an id that doesn't exist, gets the plain title instead of breaking the screen.
- **A chart with a `currency` is private unless the agent says otherwise.** Forgetting to hide money is worse than hiding too much.
- **One mistake and nothing is drawn.** Half a screen can say something else than the whole.
- **A screen can show while it is written.** `readScreen` reads unfinished JSON. It leaves out half a number, address or row, because that would be wrong, and keeps half a sentence. `fitsSoFar` then drops every piece that doesn't pass the check yet. A test cuts screens after every letter: nothing wrong shows, and nothing that showed goes away again.
- **Buttons of an unfinished screen wait,** because the words that explain them may still be coming.
- **`ActionHistory` and `ApprovalList` share `tone="danger"`** for what can't be taken back: no ticking there, no Undo here, and no "By itself" in `LevelSelect`.
- **An action has a `name`,** the only one beside `title` in Cartridge, because that is what MCP calls the word an agent uses for a tool. `Screen` takes no `ref`: what it draws depends on the value.
- **Depth and number of parts have a limit,** so a huge screen can't freeze the page.
- **`screen/schema.ts` is a small part of JSON Schema,** because models know it, MCP uses it, and TypeScript can read the props from it. A full checker would be a dependency.
- **`ApprovalList` won't tick `tone="danger"`.** Answering many at once is how people say yes without reading.

## Reader

- **The number is the button, the words only help.** Pressing the words picks a part, but a screen reader finds a toggle button with the number and reads the text as text. A chapter that is one big list of buttons can't be read.
- **One Tab stop for the whole text.** The arrow keys go from number to number. It starts again where someone left it.
- **The number and the first word share a box that never breaks,** or a number ends up alone at the end of a line.
- **Copying still works:** a press that ends with text marked picks nothing.
- **A highlight is a `mark`** mixed with the page's colour at 28%, so words keep their contrast in every cartridge. A picked part has a dotted line under it as well as a filled number.

## Slow tests

React Aria draws every row of a virtualized list when it runs in tests, so the examples with 2,000 rows take seconds on GitHub. That is why `pnpm test` gives each test 30 seconds. In a browser only the rows in view are drawn.
