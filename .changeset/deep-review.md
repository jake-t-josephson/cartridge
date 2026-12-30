---
"@longplay/cartridge": minor
---

A review of every component in every state, with a test for each kind of mistake.

**Renamed**

- `Schedule`, `ScheduleMonth`, `ScheduleList`: `isTwentyFourHour` is `hourCycle`, 12 or 24, as in `TimeField`. `onCreate` gives one object, `{ date, startTime, endTime }`.
- `TreeItem` and `NavigationMenuItem`: `aria-current="page"` is `isCurrent`, as in `Table`, `GridList` and `Board`.

**New**

- Cartridge resets the browser's own styles, so an app needs no reset.
- `llms.txt` is short, and `llms-full.txt` has every prop, now with the editor and the canvas too.
- Every word a control adds by itself can be changed with `strings`, except in the editor and the canvas, which are still in English.
- Charts take `ref`, `className` and the rest, and list their values for screen readers.
- `Tree` takes `onLoadMore` and `isPending`.
- `ScheduleMonth` and `CalendarHeatmap` take `firstDayOfWeek`.

**Fixed**

- Focus can be seen on every field, list, calendar day and board.
- Hover, picked and disabled rows in a `Tree` look like it.
- `theme="system"` and `density="default"` undo what an outer provider set.
- The checker reads comments, strings and `import * as` correctly.
