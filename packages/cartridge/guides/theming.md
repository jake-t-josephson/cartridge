# Theming

Everything Cartridge draws reads its colours, sizes and fonts from tokens, so a theme is a few lines and no component changes.

## What the provider sets

```tsx
import { UIProvider } from "@longplay/cartridge";

<UIProvider theme="system" cartridge="modern" density="default" isColorBlindSafe>
  <App />
</UIProvider>;
```

- `theme` is light, dark, or what the device uses.
- `cartridge` is the style: `classic` is chunky, `modern` is thin and plain, `handheld` is a green screen.
- `density` makes every control bigger or smaller.
- `isColorBlindSafe` swaps green and red for blue-green and orange.
- `isPrivate` blurs everything marked `isSensitive`.

Keep them in state at the root, so people can change them. A provider inside another only changes what you set on it, which is good for a preview.

## Use your own colours

Set tokens in one stylesheet, after Cartridge's. Use the `[data-cartridge]` selector, so menus and dialogs get them too. `light-dark()` holds the light and the dark colour in one line.

```css
[data-cartridge] {
  --ct-primary: light-dark(#0f766e, #14857c);
  --ct-on-primary: #ffffff;
  --ct-link: light-dark(#0f766e, #5eead4);
  --ct-focus: light-dark(#0f766e, #5eead4);
  --ct-accent: light-dark(#fde68a, #fcd34d);
  --ct-on-accent: #1d1d3b;
}
```

Write `[data-cartridge="modern"]` to change only that style.

| Token                                   | What it colours                                              |
| --------------------------------------- | ------------------------------------------------------------ |
| `--ct-primary`, `--ct-on-primary`       | the main button and what is picked, and the words on it      |
| `--ct-accent`, `--ct-on-accent`         | where you are, such as the current page, and the words on it |
| `--ct-link`, `--ct-focus`               | links, and the ring around what the keyboard is on           |
| `--ct-bg`, `--ct-surface`, `--ct-field` | the page, the boxes on it, and what you type in              |
| `--ct-fg`, `--ct-fg-muted`              | words, and quieter words                                     |
| `--ct-danger`, `--ct-success`           | the fill of what is destructive or good                      |
| `--ct-chart-1` to `--ct-chart-8`        | charts, always in this order                                 |

Words need a contrast of 4.5 to 1 with what's behind them, in light and in dark. Check both colours of every pair you change.

## Use your own shape and letters

```css
[data-cartridge] {
  --ct-font-body: "Inter", system-ui, sans-serif;
  --ct-font-display: "Inter", system-ui, sans-serif;
  --ct-radius-md: 6px;
  --ct-radius-card: 8px;
}
```

A browser only downloads Cartridge's own letters when a page uses them.

## What to leave alone

- Change tokens, never a `ct-` class. The classes can change in any release and the tokens don't.
- Give meaning with `tone`, not a colour. A theme then works everywhere at once.
- Only charts, `ColorSwatch` and schedules take a colour of their own. Use `var(--ct-chart-2)`, so it follows the theme.
