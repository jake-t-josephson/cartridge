---
"@longplay/cartridge": minor
---

Four gaps that came up when agents built the same pages with Cartridge and with shadcn.

- `Column` takes `isSecondary`. On a phone its values stand small under the row's name, so a table with many columns fits. The cells follow by themselves.
- An error that changes on leaving a field waits until the press is over, so the button under it doesn't move away from the click.
- The `toolbar` of a `Page` has the color of the page, and a search field in it takes the whole line on a phone.
- A `SplitView` right inside a `Page` is as tall as the screen and each part scrolls by itself. The new `inbox` example shows it.
