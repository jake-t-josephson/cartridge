import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const START = "<!-- cartridge -->";
const END = "<!-- /cartridge -->";
const HOOK = "npx --no-install cartridge check --hook";

const ABOUT = `${START}
## Building UI

All UI comes from \`@longplay/cartridge\`. Write no CSS, \`className\`, \`style\` or plain HTML controls.

- Read \`node_modules/@longplay/cartridge/llms.txt\` first. It is short and names every component.
- \`npx cartridge find "<what you need>"\` picks a component, and \`npx cartridge docs <Name>\` has its props and examples. Never guess a prop.
- \`npx cartridge example\` lists whole pages to start from.
- Run \`npx cartridge check --changed\` before you finish. \`--fix\` puts plain renames right.
- If something is missing, say so instead of building it by hand.
${END}`;

function readJson(file) {
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    throw new Error(
      `${file} isn't plain JSON, so it was left alone. Nothing was written.`,
    );
  }
}
const asText = (value) => `${JSON.stringify(value, null, 2)}\n`;

function withServer(file) {
  const config = readJson(file);
  if (config.mcpServers?.cartridge) return null;
  const cartridge = { command: "npx", args: ["--no-install", "cartridge", "mcp"] };
  return asText({ ...config, mcpServers: { ...config.mcpServers, cartridge } });
}

function withHook(file) {
  const settings = readJson(file);
  const after = settings.hooks?.PostToolUse ?? [];
  if (JSON.stringify(after).includes("cartridge check --hook")) return null;
  const entry = { matcher: "Edit|Write", hooks: [{ type: "command", command: HOOK }] };
  return asText({
    ...settings,
    hooks: { ...settings.hooks, PostToolUse: [...after, entry] },
  });
}

function withAbout(file) {
  const old = existsSync(file) ? readFileSync(file, "utf8") : "";
  const [start, end] = [old.indexOf(START), old.indexOf(END)];
  const next =
    start >= 0 && end > start
      ? old.slice(0, start) + ABOUT + old.slice(end + END.length)
      : `${old.trimEnd()}${old.trim() ? "\n\n" : ""}${ABOUT}\n`;
  return next === old ? null : next;
}

function withSkill(file) {
  const skill = readFileSync(
    new URL("../skills/cartridge/SKILL.md", import.meta.url),
    "utf8",
  );
  return existsSync(file) && readFileSync(file, "utf8") === skill ? null : skill;
}

const PARTS = [
  [".mcp.json", "the MCP server, so an agent can look things up", withServer],
  ["AGENTS.md", "the rules, for every agent", withAbout],
  [".claude/skills/cartridge/SKILL.md", "how to build a page, step by step", withSkill],
  [".claude/settings.json", "a check after each file Claude Code changes", withHook],
];

/** Everything `init` would write in a project. What is already there stays as it is. */
export function planSetup(root = process.cwd()) {
  return PARTS.map(([name, about, make]) => {
    const file = path.join(root, name);
    return { name, file, about, isNew: !existsSync(file), text: make(file) };
  }).filter((part) => part.text !== null);
}

export function setUp(root, { isTrial = false } = {}) {
  const parts = planSetup(root);
  if (!isTrial)
    for (const { file, text } of parts) {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
  return parts;
}
