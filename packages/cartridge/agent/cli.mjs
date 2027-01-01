#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { answerHook, changedFiles, checkFiles, filesIn, inWords } from "./files.mjs";
import {
  findComponent,
  getComponent,
  getExample,
  getGuide,
  listComponents,
} from "./library.mjs";
import { serve } from "./mcp.mjs";
import { setUp } from "./setup.mjs";

const HELP = `cartridge <command>

  init                 Set up this project for agents: the MCP server, AGENTS.md, a skill and a check after
                       each change. --dry-run only says what it would write
  mcp                  Run the MCP server (stdio)
  check <paths…>       Check components in .tsx and .jsx files, and that no stylesheet adds its own look
      --changed        Only files that differ from the last commit
      --fix            Put right what can't change how the code works
      --advice         Also say what could be better, without failing
      --json           For another program: file, line, rule, level, message and fix
      --hook           For an agent's editor: reads the change it made, and answers with what is wrong
  find <what you need> Suggest a component
  docs <names…>        Props and examples
  list                 Every component
  guide [topic]        Set-up, layout, shared words, Forms, Shells and Theming
  example [name]       A whole page to start from`;

const [command, ...given] = process.argv.slice(2);
const flags = new Set(given.filter((arg) => arg.startsWith("--")));
const args = given.filter((arg) => !arg.startsWith("--"));

function stop(message) {
  console.error(message);
  process.exit(2);
}

function check() {
  const known = ["--changed", "--fix", "--advice", "--json"];
  const unknown = [...flags].filter((flag) => !known.includes(flag));
  if (unknown.length) stop(`check has no ${unknown.join(", ")}`);
  const missing = args.filter((target) => !existsSync(target));
  if (missing.length) stop(`There is no ${missing.join(", ")}`);
  let files = args.flatMap(filesIn);
  if (flags.has("--changed")) {
    let changed;
    try {
      changed = changedFiles();
    } catch {
      stop("--changed needs a git repository with a commit in it");
    }
    const asked = new Set(files.map((file) => path.resolve(file)));
    files = (args.length ? changed.filter((file) => asked.has(file)) : changed).map(
      (file) => path.relative(process.cwd(), file),
    );
  }
  const { problems, fixed } = checkFiles(files, { isFixing: flags.has("--fix") });
  const errors = problems.filter((p) => p.level === "error");
  const shown = flags.has("--advice") ? problems : errors;
  process.exitCode = errors.length ? 1 : 0;
  if (flags.has("--json")) {
    const list = shown.map(({ at, ...problem }) => problem);
    console.log(JSON.stringify({ files: files.length, fixed, problems: list }, null, 2));
    return;
  }
  if (fixed) console.log(`Put ${fixed} right.`);
  console.log(
    shown.length ? shown.map(inWords).join("\n") : `${files.length} files, no problems`,
  );
  const fixable = errors.filter((p) => p.fix).length;
  if (fixable) console.log(`\n--fix can put ${fixable} of these right.`);
}

function init() {
  const isTrial = flags.has("--dry-run");
  let parts;
  try {
    parts = setUp(process.cwd(), { isTrial });
  } catch (error) {
    stop(error.message);
  }
  if (!parts.length) return console.log("Everything is already set up.");
  const verb = (isNew) =>
    isTrial ? (isNew ? "Would add" : "Would add to") : isNew ? "Added" : "Added to";
  for (const { name, about, isNew } of parts)
    console.log(`${verb(isNew)} ${name}: ${about}`);
}

if (command === "mcp") serve();
else if (command === "check" && flags.has("--hook")) {
  const answer = answerHook(readFileSync(0, "utf8"));
  if (answer) console.error(answer);
  process.exitCode = answer ? 2 : 0;
} else if (command === "check" && (args.length || flags.has("--changed"))) check();
else if (command === "init") init();
else if (command === "find" && args.length) console.log(findComponent(args.join(" ")));
else if (command === "docs" && args.length)
  console.log(args.map(getComponent).join("\n\n"));
else if (command === "list") console.log(listComponents());
else if (command === "guide") console.log(getGuide(args.join(" ")));
else if (command === "example") console.log(getExample(args[0]));
else console.log(HELP);
