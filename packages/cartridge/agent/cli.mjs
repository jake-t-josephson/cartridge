#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { checkCode } from "./check.mjs";
import { findComponent, getComponent, getGuide, listComponents } from "./library.mjs";
import { serve } from "./mcp.mjs";

const HELP = `cartridge <command>

  mcp                  Run the MCP server (stdio)
  check <paths…>       Check .tsx and .jsx files against the real components
  find <what you need> Suggest a component
  docs <names…>        Props and examples
  list                 Every component
  guide                Set-up, layout, forms, tokens and shared words`;

function filesIn(target) {
  if (!statSync(target).isDirectory()) return [target];
  return readdirSync(target, { withFileTypes: true })
    .filter((e) => !e.name.startsWith(".") && !["node_modules", "dist"].includes(e.name))
    .flatMap((e) => filesIn(path.join(target, e.name)))
    .filter((f) => /\.[jt]sx$/.test(f));
}

const [command, ...args] = process.argv.slice(2);

if (command === "mcp") serve();
else if (command === "check" && args.length) {
  const files = args.flatMap(filesIn);
  const found = files.flatMap((file) =>
    checkCode(readFileSync(file, "utf8")).map((p) => `${file}:${p.line} ${p.message}`),
  );
  console.log(found.length ? found.join("\n") : `${files.length} files, no problems`);
  process.exitCode = found.length ? 1 : 0;
} else if (command === "find" && args.length) console.log(findComponent(args.join(" ")));
else if (command === "docs" && args.length)
  console.log(args.map(getComponent).join("\n\n"));
else if (command === "list") console.log(listComponents());
else if (command === "guide") console.log(getGuide());
else console.log(HELP);
