import { createInterface } from "node:readline";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { checkCode, fixCode } from "./check.mjs";
import { checkFiles, filesIn, inWords } from "./files.mjs";
import {
  NotFound,
  exampleNames,
  findComponent,
  getComponents,
  getExample,
  getGuide,
  listComponents,
  topics,
} from "./library.mjs";

const { version } = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
class ToolError extends Error {}
const text = (description) => ({ type: "string", description });

const CLEAN = "No problems found. TypeScript still has the last word on types.";
const inLine = (p) =>
  `Line ${p.line}: ${p.level === "advice" ? "Advice: " : ""}${p.message}`;

function checkText(code) {
  const problems = checkCode(code);
  if (!problems.length) return CLEAN;
  const said = problems.map(inLine).join("\n");
  const { code: better, count } = fixCode(code);
  return count
    ? `${said}\n\nWith ${count} of these put right:\n\n\`\`\`tsx\n${better.trim()}\n\`\`\``
    : said;
}

function checkPaths(paths) {
  const root = realpathSync(process.cwd());
  const files = paths.flatMap((name) => {
    const target = path.resolve(root, name);
    if (!existsSync(target)) throw new ToolError(`There is no ${name}`);
    const inside = path.relative(root, realpathSync(target));
    if (inside.startsWith("..") || path.isAbsolute(inside))
      throw new ToolError(`${name} is outside this project`);
    return filesIn(target);
  });
  if (!files.length) throw new ToolError("There are no .tsx, .jsx or style files there");
  const { problems } = checkFiles(files);
  if (!problems.length) return CLEAN;
  const said = problems.map((p) => inWords({ ...p, file: path.relative(root, p.file) }));
  if (problems.some((p) => p.fix))
    said.push("", "npx cartridge check --fix <paths> puts the plain renames right.");
  return said.join("\n");
}

const TOOLS = [
  {
    name: "find_component",
    description:
      "Say what you need in plain words, such as “ask before deleting”, and get the Cartridge component for it. Start here.",
    inputSchema: {
      type: "object",
      properties: { need: text("What the person should see or do") },
      required: ["need"],
    },
    run: ({ need }) => findComponent(need),
  },
  {
    name: "get_component",
    description:
      "When to use a component, its props with their defaults, and working examples. Ask for several at once.",
    inputSchema: {
      type: "object",
      properties: {
        names: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          description: "Such as Button, Dialog",
        },
      },
      required: ["names"],
    },
    run: ({ names }) => getComponents(names, "\n\n---\n\n"),
  },
  {
    name: "list_components",
    description: "Every component and chart, one line each.",
    inputSchema: { type: "object", properties: {} },
    run: () => listComponents(),
  },
  {
    name: "get_guide",
    description:
      "How to set up, lay out a page, build a form, hold values and change the theme, and the words every component shares. Read it once before the first page.",
    inputSchema: {
      type: "object",
      properties: {
        topic: { type: "string", enum: topics, description: "Leave out for all of it" },
      },
    },
    run: ({ topic }) => getGuide(topic),
  },
  {
    name: "get_example",
    description:
      "The code of a whole page to start from, such as a long list, a dashboard or a form. Leave the name out to see what each one shows.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", enum: exampleNames, description: "Which page" },
      },
    },
    run: ({ name }) => getExample(name),
  },
  {
    name: "check_code",
    description:
      "Checks JSX against the real components: wrong names, props, values and places, missing names for screen readers, className and style, and plain HTML that has a component. Give paths for files that are saved, or code for what isn't. Run it on everything you write.",
    inputSchema: {
      type: "object",
      properties: {
        paths: {
          type: "array",
          items: { type: "string" },
          description:
            "Saved files or folders in this project, such as src/pages/Trips.tsx",
        },
        code: text("A whole .tsx file, with its imports"),
      },
    },
    run: ({ paths, code }) => (code === undefined ? checkPaths(paths) : checkText(code)),
  },
];

const INSTRUCTIONS =
  "Cartridge is this project's React component library. Build all UI from it: no hand-made controls, CSS files or hex colours. " +
  "Call get_guide once, get_example before a new page, find_component when you are not sure what to use, get_component before using something new, and check_code with the paths of what you wrote. " +
  "If something is missing, tell the user instead of building it by hand.";

const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

class RequestError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function callTool(params) {
  const name = params?.name;
  const args = params?.arguments ?? {};
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) throw new RequestError(-32602, `Unknown tool: ${name}`);
  const missing = (tool.inputSchema.required ?? []).filter((key) => {
    const isList = tool.inputSchema.properties[key].type === "array";
    return isList
      ? !Array.isArray(args[key]) || !args[key].every((v) => typeof v === "string")
      : typeof args[key] !== "string";
  });
  const wrong = (said) => ({ content: [{ type: "text", text: said }], isError: true });
  if (missing.length) return wrong(`Missing or wrong: ${missing.join(", ")}`);
  if (name === "check_code") {
    const hasPaths =
      Array.isArray(args.paths) &&
      args.paths.length > 0 &&
      args.paths.every((v) => typeof v === "string");
    if (typeof args.code !== "string" && !hasPaths)
      return wrong("Missing or wrong: paths or code");
  }
  try {
    return { content: [{ type: "text", text: tool.run(args) }] };
  } catch (error) {
    if (error instanceof ToolError || error instanceof NotFound)
      return wrong(error.message);
    throw error;
  }
}

export function handle(message) {
  const { method, params } = message;
  switch (method) {
    case "initialize":
      return {
        protocolVersion: VERSIONS.includes(params?.protocolVersion)
          ? params.protocolVersion
          : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "cartridge", version },
        instructions: INSTRUCTIONS,
      };
    case "ping":
      return {};
    case "tools/list":
      return {
        tools: TOOLS.map(({ run, ...tool }) => ({
          ...tool,
          annotations: { readOnlyHint: true, openWorldHint: false },
        })),
      };
    case "tools/call":
      return callTool(params);
    default:
      throw new RequestError(-32601, `Unknown method: ${method}`);
  }
}

export function respond(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Not JSON" } };
  }
  if (message?.id === undefined || typeof message.method !== "string") return null;
  try {
    return { jsonrpc: "2.0", id: message.id, result: handle(message) };
  } catch (error) {
    return {
      jsonrpc: "2.0",
      id: message.id,
      error: {
        code: typeof error.code === "number" ? error.code : -32603,
        message: error.message,
      },
    };
  }
}

export function serve() {
  createInterface({ input: process.stdin }).on("line", (line) => {
    if (!line.trim()) return;
    const reply = respond(line);
    if (reply) process.stdout.write(`${JSON.stringify(reply)}\n`);
  });
}
