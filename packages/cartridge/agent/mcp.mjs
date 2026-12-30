import { createInterface } from "node:readline";
import { readFileSync } from "node:fs";
import { checkCode } from "./check.mjs";
import {
  exampleNames,
  findComponent,
  getComponent,
  getExample,
  getGuide,
  listComponents,
  topics,
} from "./library.mjs";

const { version } = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
const text = (description) => ({ type: "string", description });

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
    run: ({ names }) => names.map(getComponent).join("\n\n---\n\n"),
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
      "Checks JSX against the real components: wrong names, props and values, missing required props, className and style, and plain HTML that has a component. Run it on every file you write.",
    inputSchema: {
      type: "object",
      properties: { code: text("A whole .tsx file, with its imports") },
      required: ["code"],
    },
    run: ({ code }) => {
      const problems = checkCode(code);
      return problems.length
        ? problems.map((p) => `Line ${p.line}: ${p.message}`).join("\n")
        : "No problems found. TypeScript still has the last word on types.";
    },
  },
];

const INSTRUCTIONS =
  "Cartridge is the component library for Longplay apps. Build all UI from it: no hand-made controls, CSS files or hex colours. " +
  "Call get_guide once, get_example before a new page, find_component when you are not sure what to use, get_component before using something new, and check_code on what you wrote. " +
  "If something is missing, tell the user instead of building it by hand.";

const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

class RequestError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function callTool({ name, arguments: args = {} } = {}) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) throw new RequestError(-32602, `Unknown tool: ${name}`);
  const missing = (tool.inputSchema.required ?? []).filter((key) => {
    const isList = tool.inputSchema.properties[key].type === "array";
    return isList
      ? !Array.isArray(args[key]) || !args[key].every((v) => typeof v === "string")
      : typeof args[key] !== "string";
  });
  if (missing.length)
    return {
      content: [{ type: "text", text: `Missing or wrong: ${missing.join(", ")}` }],
      isError: true,
    };
  return { content: [{ type: "text", text: tool.run(args) }] };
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
      error: { code: error.code ?? -32603, message: error.message },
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
