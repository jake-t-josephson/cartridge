---
"@longplay/cartridge": patch
---

Fixes from a full review.

- `Link` is underlined, so it doesn't depend on color alone. `isQuiet` still underlines only when pointed at.
- `DonutChart` with a `total` starts at the top, and stays there when its size changes.
- Selected, hovered and current rows show on striped tables, and in divided lists on a phone. A toned `Badge` stays readable when pointed at.
- `AlertDialog` always runs `onCancel`, `FormDialog` can't be left with Back while it saves, and a failed `ChatInput` says so.
- `ChatStep` opens when it starts to wait for a yes.
- The calendar of a date picker has the field's name. Opening folded lines in `Diff` and `DocumentDiff` keeps the keyboard's place.
- `BarChart` and `ColorSwatchPicker` can be cleared with `null`, and the picker follows a form's reset.
- `MenuSection`, `ListBoxSection` and `GridListSection` follow their `dependencies`.
- The `Editor` no longer takes an address such as `/\example.com` for a page of your own app.
- `SplitView` tells `onChangeEnd` only about changes, and `Reader` and `SplitView` leave shortcuts such as Alt and an arrow alone.
- `ToggleButton` takes the look of the group it is in, as `Button` does.
