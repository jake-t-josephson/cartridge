---
"@longplay/cartridge": minor
---

For apps that people and agents use together.

- `@longplay/cartridge/screen` is new. `Screen` draws a screen an agent wrote as data, from the parts you allow, and never draws one with a mistake. `checkScreen` says what is wrong in sentences, and `screenSchema` tells a model what it can use.
- `defineAction` describes something once for both: a button on a `Screen`, and with `actionTools` a tool for an agent.
- `chartParts` in `@longplay/cartridge/charts` lets an agent use four charts.
- `ApprovalList` holds everything agents want to do that waits for a yes, and answers several at once.
- A new guide, Agents, and a page to start from, `agent-screen`.
