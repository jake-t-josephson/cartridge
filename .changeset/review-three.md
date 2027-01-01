---
"@longplay/cartridge": patch
---

Third review, one round of fixes:

- `FormDialog` no longer closes on a press outside or a drag once something is typed. Cancel, the X and Escape still close it.
- `Table` with `isSecondary` columns: the empty and loading rows use the full width on a phone.
- `NavigationMenu`: a button that opens a group is as wide and high as the links beside it.
- `Badge isPressable` cuts long words short, a wrapped `Tag` takes a second line, and `SearchField` keeps its words clear of the clear button.
- `ComboBox` says "Nothing matches" instead of closing without a word.
- `Questionnaire` shows a dot or a box on each answer, so picking one and picking several look different.
- `FieldRows`: code fields, search fields and checkbox groups fit in.
- `ScheduleMonth` draws `selectedDay` in the full month too.
- `Editor`: splitting, pasting or removing a linked checklist line no longer counts as ticking it.
- `cartridge check` asks for a missing `id` on items whose value is saved, for a name on tabs, tag groups, meters and sliders, and knows every export. The editor hook leaves advice out.
- The `settings` example uses `FieldRows`, and `table` has search, a filter and an empty state.
