import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const CLI = fileURLToPath(new URL("./cli.mjs", import.meta.url));
const BAD = `import { Button } from "@longplay/cartridge";\nexport const a = <Button disabled onPress={go}>Go</Button>;\n`;
const GOOD = BAD.replace("disabled", "isDisabled");

let dir;
beforeEach(() => (dir = mkdtempSync(path.join(tmpdir(), "cartridge-"))));
afterEach(() => rmSync(dir, { recursive: true }));

const write = (name, text) => {
  mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
  writeFileSync(path.join(dir, name), text);
};
const read = (name) => readFileSync(path.join(dir, name), "utf8");
const run = (args, input = "") => {
  const { status, stdout, stderr } = spawnSync("node", [CLI, ...args], {
    cwd: dir,
    input,
    encoding: "utf8",
  });
  return { status, stdout, stderr };
};
const git = (...args) =>
  execFileSync(
    "git",
    [
      "-c",
      "user.name=a",
      "-c",
      "user.email=a@example.com",
      "-c",
      "core.hooksPath=/dev/null",
      "-c",
      "commit.gpgsign=false",
      ...args,
    ],
    { cwd: dir, stdio: "pipe" },
  );

describe("cartridge check", () => {
  it("fails with what's wrong, puts it right with --fix, and then passes", () => {
    write("src/a.tsx", BAD);
    const before = run(["check", "src"]);
    expect(before.status).toBe(1);
    expect(before.stdout).toContain(
      "src/a.tsx:2 Button has no disabled. Use isDisabled.",
    );
    expect(before.stdout).toContain("--fix can put 1 of these right.");
    expect(read("src/a.tsx")).toBe(BAD);
    const fixed = run(["check", "src", "--fix"]);
    expect(fixed).toMatchObject({
      status: 0,
      stdout: "Put 1 right.\n1 files, no problems\n",
    });
    expect(read("src/a.tsx")).toBe(GOOD);
  });
  it("gives other programs JSON", () => {
    write("a.tsx", BAD);
    expect(JSON.parse(run(["check", "a.tsx", "--json"]).stdout)).toEqual({
      files: 1,
      fixed: 0,
      problems: [
        {
          file: "a.tsx",
          line: 2,
          rule: "unknown-prop",
          level: "error",
          message: "Button has no disabled. Use isDisabled.",
          fix: expect.objectContaining({ text: "isDisabled" }),
        },
      ],
    });
  });
  it("keeps advice out of the way, and never fails for it", () => {
    write(
      "a.tsx",
      BAD.replace("disabled onPress={go}", "")
        .replace("<Button", "<p><Button")
        .replace("</Button>", "</Button></p>"),
    );
    write(
      "b.tsx",
      `import { Button, Card } from "@longplay/cartridge";\nexport const b = <Card><Button>Go</Button></Card>;`,
    );
    expect(run(["check", "b.tsx"])).toMatchObject({
      status: 0,
      stdout: "1 files, no problems\n",
    });
    const told = run(["check", "b.tsx", "--advice"]);
    expect(told.status).toBe(0);
    expect(told.stdout).toContain("b.tsx:2 Advice: Button does nothing.");
  });
  it("looks only at what changed, new files too", () => {
    write("old.tsx", BAD);
    write("touched.tsx", GOOD);
    git("init", "-q");
    git("add", ".");
    git("commit", "-qm", "first");
    const nothing = run(["check", "--changed"]);
    expect(nothing.status).toBe(0);
    expect(nothing.stdout).toContain("nothing was checked");
    write("touched.tsx", BAD);
    write("src/a new one.tsx", BAD);
    write("node_modules/x/b.tsx", BAD);
    const { stdout } = run(["check", "--changed"]);
    expect(stdout).toContain("touched.tsx:2");
    expect(stdout).toContain("src/a new one.tsx:2");
    expect(stdout).not.toMatch(/old\.tsx|node_modules/);
    expect(run(["check", "--changed", "src"]).stdout).not.toContain("touched.tsx");
  });
  it("says what it doesn't know", () => {
    expect(run(["check", "nope"])).toMatchObject({
      status: 2,
      stderr: "There is no nope\n",
    });
    write("a.tsx", GOOD);
    expect(run(["check", "a.tsx", "--fixx"]).status).toBe(2);
    expect(run(["check", "--changed"]).stderr).toContain("needs a git repository");
  });
});

describe("cartridge check --hook", () => {
  const hook = (name, more) =>
    run(
      ["check", "--hook"],
      JSON.stringify({
        cwd: dir,
        tool_input: { file_path: path.join(dir, name) },
        ...more,
      }),
    );
  it("tells the agent what's wrong, and leaves its file alone", () => {
    write("a.tsx", BAD);
    const { status, stderr } = hook("a.tsx");
    expect(status).toBe(2);
    expect(stderr).toContain("Use isDisabled");
    expect(stderr).toContain("check --fix");
    expect(read("a.tsx")).toBe(BAD);
  });
  it("stays quiet about everything else", () => {
    write("good.tsx", GOOD);
    write("other.tsx", "export const a = <button>Go</button>;");
    write("notes.md", "<button>");
    for (const name of ["good.tsx", "other.tsx", "notes.md", "gone.tsx"])
      expect(hook(name), name).toEqual({ status: 0, stdout: "", stderr: "" });
    expect(run(["check", "--hook"], "nonsense").status).toBe(0);
    expect(run(["check", "--hook"], "null").status).toBe(0);
  });
});

describe("cartridge init", () => {
  const NAMES = [
    ".mcp.json",
    "AGENTS.md",
    ".claude/skills/cartridge/SKILL.md",
    ".claude/settings.json",
  ];
  it("only says what it would do with --dry-run", () => {
    const { stdout } = run(["init", "--dry-run"]);
    for (const name of NAMES) {
      expect(stdout).toContain(`Would add ${name}`);
      expect(existsSync(path.join(dir, name))).toBe(false);
    }
  });
  it("keeps what is there, and does nothing the second time", () => {
    write(".mcp.json", JSON.stringify({ mcpServers: { mine: { command: "x" } } }));
    write("AGENTS.md", "# Mine\n\nBe kind.\n");
    const own = { matcher: "Bash", hooks: [{ type: "command", command: "mine" }] };
    write(
      ".claude/settings.json",
      JSON.stringify({ model: "x", hooks: { PostToolUse: [own], Stop: [] } }),
    );
    expect(run(["init"]).status).toBe(0);
    expect(Object.keys(JSON.parse(read(".mcp.json")).mcpServers)).toEqual([
      "mine",
      "cartridge",
    ]);
    expect(read("AGENTS.md")).toMatch(/^# Mine\n\nBe kind\.\n\n<!-- cartridge -->/);
    const settings = JSON.parse(read(".claude/settings.json"));
    expect(settings).toMatchObject({ model: "x", hooks: { Stop: [] } });
    expect(settings.hooks.PostToolUse).toHaveLength(2);
    expect(settings.hooks.PostToolUse[0]).toEqual(own);
    const all = NAMES.map(read);
    expect(run(["init"]).stdout).toBe("Everything is already set up.\n");
    expect(NAMES.map(read)).toEqual(all);
  });
  it("brings its own part of AGENTS.md up to date", () => {
    write(
      "AGENTS.md",
      "Before\n\n<!-- cartridge -->\nold\n<!-- /cartridge -->\n\nAfter\n",
    );
    run(["init"]);
    expect(read("AGENTS.md")).toMatch(
      /^Before\n\n<!-- cartridge -->\n## Building UI[\s\S]*<!-- \/cartridge -->\n\nAfter\n$/,
    );
  });
  it("writes nothing when a file can't be read", () => {
    write(".claude/settings.json", "{ // mine\n}");
    const { status, stderr } = run(["init"]);
    expect(status).toBe(2);
    expect(stderr).toContain("Nothing was written");
    expect(existsSync(path.join(dir, ".mcp.json"))).toBe(false);
  });
});

describe("check_code over MCP", () => {
  const ask = (args) => {
    const line = JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name: "check_code", arguments: args },
    });
    return JSON.parse(run(["mcp"], `${line}\n`).stdout).result;
  };
  it("reads saved files by path, inside the project only", () => {
    write("src/a.tsx", BAD);
    expect(ask({ paths: ["src"] }).content[0].text).toContain(
      "src/a.tsx:2 Button has no disabled",
    );
    for (const paths of [["../"], ["/etc/hosts"], ["nope.tsx"], []])
      expect(ask({ paths }).isError, paths.join()).toBe(true);
    expect(ask({}).isError).toBe(true);
  });
  it("gives the code back with the plain renames done", () => {
    expect(ask({ code: BAD }).content[0].text).toContain(
      `<Button isDisabled onPress={go}>`,
    );
    expect(ask({ code: GOOD }).content[0].text).toMatch(/^No problems/);
  });
});

describe("the commands", () => {
  const help = (args) => {
    const { status, stdout } = run(args);
    expect(status).toBe(0);
    expect(stdout).toContain("cartridge <command>");
  };

  it("writes nothing when someone asks for help or mistypes a flag", () => {
    help(["init", "--help"]);
    help(["init", "-h"]);
    const { status, stderr } = run(["init", "--dryrun"]);
    expect(status).toBe(2);
    expect(stderr).toContain("init has no --dryrun");
    expect(existsSync(path.join(dir, "AGENTS.md"))).toBe(false);
  });

  it("fails when a command doesn't exist, lacks a word or finds nothing", () => {
    help([]);
    expect(run(["chekc"])).toMatchObject({ status: 2, stdout: "" });
    expect(run(["docs"])).toMatchObject({ status: 2, stdout: "" });
    expect(run(["check"])).toMatchObject({ status: 2, stdout: "" });
    for (const args of [
      ["docs", "Zzzz"],
      ["guide", "Zzzz"],
      ["example", "Zzzz"],
    ])
      expect(run(args)).toMatchObject({ status: 1, stdout: "" });
  });

  it("knows names in any case, and names from other libraries", () => {
    expect(run(["docs", "dialog"]).stdout).toContain("### Dialog");
    expect(run(["guide", "forms"]).status).toBe(0);
    expect(run(["docs", "Accordion"]).stdout).toContain("Use DisclosureGroup.");
    expect(run(["find", "a kanban"]).stdout).toMatch(/- Board:/);
  });

  it("says which files it can't read, and passes over a broken link", () => {
    write("README.md", "# Hi");
    write("src/a.tsx", GOOD);
    symlinkSync(path.join(dir, "gone.tsx"), path.join(dir, "src/b.tsx"));
    const { status, stdout, stderr } = run(["check", "README.md", "src"]);
    expect(status).toBe(0);
    expect(stdout).toContain("1 files, no problems");
    expect(stderr).toContain("Skipped README.md");
  });

  it("checks a stylesheet after an agent changes it", () => {
    write("src/a.css", ".page { margin: 4px; }");
    const { status, stderr } = run(
      ["check", "--hook"],
      JSON.stringify({ cwd: dir, tool_input: { file_path: "src/a.css" } }),
    );
    expect(status).toBe(2);
    expect(stderr).toContain("Leave out margin");
  });
});
