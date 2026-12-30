#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { checkCode, checkStyles } from "./check.mjs";
import {
  findComponent,
  getComponent,
  getExample,
  getGuide,
  listComponents,
} from "./library.mjs";
import { serve } from "./mcp.mjs";

const HELP = `cartridge <command>

  mcp                  Run the MCP server (stdio)
  check <paths…>       Check components in .tsx and .jsx files, and that no stylesheet adds its own look
  find <what you need> Suggest a component
  docs <names…>        Props and examples
  list                 Every component
  guide [topic]        Set-up, layout, shared words, Forms, Shells and Theming
  example [name]       A whole page to start from`;

function filesIn(target) {
  if (!statSync(target).isDirectory()) return [target];
  return readdirSync(target, { withFileTypes: true })
    .filter((e) => !e.name.startsWith(".") && !["node_modules", "dist"].includes(e.name))
    .flatMap((e) => filesIn(path.join(target, e.name)))
    .filter((f) => /\.([jt]sx|css|s[ac]ss|less)$/.test(f));
}

const [command, ...args] = process.argv.slice(2);

if (command === "mcp") serve();
else if (command === "check" && args.length) {
  const missing = args.filter((target) => !existsSync(target));
  if (missing.length) {
    console.error(`There is no ${missing.join(", ")}`);
    process.exit(2);
  }
  const files = args.flatMap(filesIn);
  const found = files.flatMap((file) =>
    (/[jt]sx$/.test(file) ? checkCode : checkStyles)(readFileSync(file, "utf8")).map(
      (p) => `${file}:${p.line} ${p.message}`,
    ),
  );
  console.log(found.length ? found.join("\n") : `${files.length} files, no problems`);
  process.exitCode = found.length ? 1 : 0;
} else if (command === "find" && args.length) console.log(findComponent(args.join(" ")));
else if (command === "docs" && args.length)
  console.log(args.map(getComponent).join("\n\n"));
else if (command === "list") console.log(listComponents());
else if (command === "guide") console.log(getGuide(args.join(" ")));
else if (command === "example") console.log(getExample(args[0]));
else console.log(HELP);
