# Shells

Every page starts from a shell that Cartridge already draws, so an app needs no CSS of its own.

## Pick the shell

`npx cartridge example <name>` prints the whole page.

| The page is                                                                  | Made with                                              | Example        |
| ---------------------------------------------------------------------------- | ------------------------------------------------------ | -------------- |
| The frame around every page: links, bars, a phone's title bar and bottom bar | `AppShell`, `Sidebar`, `TitleBar`, `NavigationMenu`    | `app-shell`    |
| One small card in the middle: sign in, an invite, a first step               | `Page width="narrow" isCentered` with a `Card`         | `sign-in`      |
| An overview with numbers and charts                                          | `Page` with `Card` and `Grid`                          | `dashboard`    |
| A long list to search and act on                                             | `Page toolbar` with a divided `GridList`               | `long-list`    |
| Rows with columns to sort                                                    | `Page` with `Table`                                    | `table`        |
| A list with the picked one open beside it                                    | `Grid columns="main-side"` with `SidePanel`            | `side-panel`   |
| Something to read through, such as mail, with the list always in view        | `Page width="full"` with a `SplitView` right inside it | `inbox`        |
| One thing with a big picture, such as a podcast or a place                   | `Page picture`                                         | `picture-page` |
| Settings or a form                                                           | `Page width="standard"` with a `Card` for each part    | `settings`     |
| Days and hours                                                               | `Schedule`                                             | `calendar`     |
| One thing with its facts, history and files, such as an order                | `Page` with `Grid columns="main-side"`                 | `detail`       |
| The front page of a product, with prices and questions                       | `Page` with a `Section` for each part                  | `landing`      |
| Signing up or setting up, in steps                                           | `Steps` above a `Card`                                 | `sign-up`      |
| A conversation                                                               | `Chat`                                                 | `agent-chat`   |
| A change that waits for a yes                                                | `Diff` and `DocumentDiff`                              | `review`       |
| Things to look through as small live pictures, or one to try with its code   | `Preview`                                              | `gallery`      |

Nothing there yet, a page that failed or one that doesn't exist: `Page isCentered` with its own title and a way out, as in the `not-found` example. Inside a page, a list with nothing in it shows an `EmptyState`.

## Change the width and the space

- `Page width` is `narrow`, `reading`, `standard`, `wide` or `full`. The page keeps its own space at the sides, also on a phone.
- `Page` spaces its children. Inside a card, `Stack gap` and `Grid gap` do.
- Lists reach the edges with `Card isPadded={false}`, and lose their box on a phone by themselves.

## When a shell is missing

Don't fix it with CSS in the app. The next page would need the same fix, and it breaks with the next release. Do this instead:

1. Look for it: `npx cartridge find "what you need"`.
2. See if a prop of the closest component does it: `npx cartridge docs Page`.
3. Say what is missing, to whoever looks after Cartridge. In its own repo, add it as a variant of the component it belongs to, with a page in `examples` that shows it.

## Keep it that way

```bash
npx cartridge check src
```

It fails on `className`, `style`, `<style>`, plain tags such as `<div>`, and on any stylesheet that does more than set `--ct-` tokens. Run it on every pull request, and CSS can't come back unnoticed. `npx cartridge init` also runs it after each file an agent changes.
