---
"@longplay/cartridge": minor
---

The checker understands how components belong together, and agents are set up with one command.

- `npx cartridge init` adds the MCP server, the rules in `AGENTS.md`, a skill and a check after each change. `--dry-run` only says what it would write.
- `cartridge check` finds parts in the wrong place, dialogs on dialogs, buttons in buttons, values that can't change, doubled ids, pictures and tables without a name, and other UI libraries.
- `cartridge check` takes `--fix`, `--changed`, `--json`, `--advice` and `--hook`.
- `check_code` on the MCP server takes `paths`, and gives code back with plain renames done.
