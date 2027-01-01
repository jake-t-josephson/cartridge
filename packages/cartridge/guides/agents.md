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

- The button always says the action's `title`. An agent can't give it other words.
- `run` only gets an input that fits. Your server still has to check who is asking and whether they may.
- Set `tone="danger"` on what can't be taken back. People are then asked first.

## Ask before it happens

- In a conversation, `ChatStep onApprove` asks about one thing.
- For everything that waits, use `ApprovalList`. People answer one row, or tick several. What can't be taken back is answered by itself.
- Write each `title` yourself from your own data, such as “Finish “Water the plants””. The agent's reason goes in `description`. People have to be able to trust what they say yes to.
- Show what was done afterwards, each with an Undo button where that is possible.
- Let people choose per action: never, ask first, or by itself. A `Select` in `FieldRows` does that. Start with never.
