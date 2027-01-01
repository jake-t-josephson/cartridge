---
name: cartridge
description: Builds and changes user interface with the Cartridge component library (@longplay/cartridge). Use for any page, form, dialog, table, list, chart, menu or chat in a React project that has it, and when its checker reports a problem.
---

# Building with Cartridge

Cartridge has every control, layout and chart. An app that uses it has no CSS of its own, so there is nothing to style: pick the right component and give it the right props.

The commands below need nothing but the package. With the `cartridge` MCP server, use its tools of the same name instead.

## Steps

1. **Learn the words once.** Read `node_modules/@longplay/cartridge/llms.txt`. It names every component in one line and lists the words they share, such as `tone`, `variant`, `size` and `onPress`.
2. **Start from a whole page.** `npx cartridge example` lists them, `npx cartridge example dashboard` prints one. Copy the closest and change it. That gets the phone layout right from the start.
3. **Find what you need.** `npx cartridge find "ask before deleting something"`. Describe what the person sees or does, not a name from another library.
4. **Read before you write.** `npx cartridge docs Dialog TextField` prints props and working examples. Never guess a prop: names from Material UI, shadcn or plain HTML are often different here.
5. **Check.** `npx cartridge check --changed`, then TypeScript. `--fix` puts plain renames right, so only the rest needs thought.
6. **Look at it**, at 390 pixels wide and on a computer, in light and dark.

## Choices people get wrong

- A question with a yes or no: `AlertDialog`. A form on top of the page: `FormDialog`. A side panel: `Dialog placement="right"`. Never one on top of another; use `onBack` for a second step.
- A short list to pick from: `Select`. One to search: `ComboBox`. Two to five choices that are always in view: `ToggleGroup`.
- Rows that open something: `GridList`. Rows to compare by column: `Table`, with `isRowHeader` on the column that names the row.
- Something saved or failed: `toastQueue.add`. Something to read before going on: `Alert`.
- One solid `Button` for each page or dialog. The others are `outline` or `ghost`.
- Hold a value yourself (`value` and `onChange`) only when something else needs it. Otherwise use `defaultValue`.

## When an agent is part of the page

- It wants to change something: `ChatStep` with `onApprove` and `onDeny`, and what would change inside it, as a `Diff` or `DocumentDiff`.
- It needs to know something first: `Questionnaire`, rather than questions in a message.
- It writes an answer: `ChatMessage` with `Markdown`. Never put its text into HTML.

## When something is missing

Say which component or prop is missing and what it's for. Don't build it by hand, and don't add `className` or `style` to get around it.
