---
"@longplay/cartridge": minor
---

Screens that agents write say more.

- An action takes `formatTitle`, so two buttons for the same action can say “Move to Monday” and “Move to Friday”.
- Chart parts take `currency`, and then show $1,500 instead of 1500. Such a chart is private unless the agent says otherwise.
- While a screen is being written, amounts stay hidden for people who hide them, also before the agent has written `isSensitive`.
