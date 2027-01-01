---
"@longplay/cartridge": patch
---

The agent tools do only what you ask, and the check finds more.

- `npx cartridge init --help` and mistyped flags no longer write files. An unknown command, a missing word and a name that isn't there end with an error code and the message on stderr.
- The MCP server starts from the installed package only (`npx --no-install`). Lookups that find nothing say so as an error.
- Names work in any case, and names from other libraries lead to ours: `Accordion` to `DisclosureGroup`, `Kanban` to `Board`, `Drawer` to `Dialog`.
- The check asks for a name on lists, tables and groups, and finds `--ct-` tokens that don't exist and colors of your own in a chart's series. The check after each change reads stylesheets too.
- No more alarms about tab panels from your own components, two sides of a condition, `isIconOnly={false}` and commented-out imports.
- `styles.css` is the only stylesheet to import: it has the tokens and fonts in it. The fonts come with their license.
- Only files with hooks or JSX say `"use client"`, so `toMarkdown` and other plain functions run on a server.
