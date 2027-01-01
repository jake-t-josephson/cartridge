# Agents

For an app that people and their agents use together: screens an agent writes, actions both can do, and one place to say yes or no. The `agent-screen` example has all three on one page.

## Let an agent write a screen

An agent writes a screen as data, and `Screen` draws it from the parts you allow. It can't bring code, styles or addresses of other sites, and a screen with a mistake is never drawn.

```tsx
import {
  Screen,
  checkScreen,
  screenParts,
  screenSchema,
} from "@longplay/cartridge/screen";
import { chartParts } from "@longplay/cartridge/charts";

const parts = { ...screenParts, ...chartParts };

const inputSchema = screenSchema({ parts, actions });
const problems = checkScreen(answer.screen, { parts, actions });
<Screen value={answer.screen} parts={parts} actions={actions} fallback={<Home />} />;
```

1. Give the model `screenSchema` as the input of a tool. It names every part and prop.
2. Run `checkScreen` on what comes back. It says what is wrong in sentences, so send them back and the agent puts it right.
3. Draw it with `Screen`. With `fallback`, people see the usual page when a saved screen no longer fits.

Keep `parts` and `actions` outside the component, so the screen isn't checked again on every render.

## Show it while it is written

A screen takes a model some seconds. `readScreen` reads the unfinished text of the tool call, and `isPending` lets `Screen` draw what is there.

```tsx
<Screen
  value={isWriting ? readScreen(textSoFar) : answer.screen}
  isPending={isWriting}
  parts={parts}
  actions={actions}
  fallback={<Home />}
/>
```

- Only finished pieces show, and never half a number or half an address. A sentence grows as it is written.
- Amounts count as private until the screen is finished, because `isSensitive` can come after the number.
- Buttons wait until the whole screen is there and has been checked.
- Once `isPending` is off, a screen with a mistake makes way for `fallback`.

## Keep private things private

Make a part of your own with `definePart` that gets its own data. The agent only says where it goes and never sees what's in it.

```tsx
const parts = {
  Section: screenParts.Section,
  Budget: definePart({
    description: "What is left to spend this month.",
    render: () => <BudgetCard />,
  }),
};
```

## Write an action once

`defineAction` holds the name, the words, what it needs and what it does. `Screen` makes a button of it, and `actionTools` a tool for an agent, in the shape MCP uses.

- The button says the action's `title`, or what `formatTitle` makes of the input, such as “Move to Monday”. Use it when a screen can hold the same action twice. An agent can't give a button other words, so look names up in your own data.
- `run` only gets an input that fits. Your server still has to check who is asking and whether they may.
- Set `tone="danger"` on what can't be taken back. People are then asked first.

## Ask before it happens

- In a conversation, `ChatStep onApprove` asks about one thing.
- For everything that waits, use `ApprovalList`. People answer one row, or tick several. What can't be taken back is answered by itself.
- Write each `title` yourself from your own data, such as “Finish “Water the plants””. The agent's reason goes in `description`. People have to be able to trust what they say yes to.

## Afterwards

- Show what was done in `ActionHistory`, below what still waits. It offers Undo on everything that is done, unless its `tone` is `danger`.
- Undo only what nobody has changed since. Say so when it can't be undone any more.
- Let people choose how much an agent may do: one `LevelSelect` for each action, in `FieldRows`. It starts at never. Check the level on your server, too.
