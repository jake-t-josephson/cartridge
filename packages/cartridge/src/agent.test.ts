import { describe, expect, it } from "vitest";
// @ts-expect-error a plain script without types
import * as checker from "../agent/check.mjs";
// @ts-expect-error a plain script without types
import * as library from "../agent/library.mjs";
// @ts-expect-error a plain script without types
import * as mcp from "../agent/mcp.mjs";
// @ts-expect-error a plain script without types
import * as guide from "../scripts/guide.mjs";

const tokens = guide.readGuide("src/styles/tokens.css") as string;

const check = (code: string) =>
  (checker.checkCode(code) as { line: number; message: string }[]).map(
    (p) => `${p.line}: ${p.message}`,
  );
const send = (method: string, params?: unknown, id: number | undefined = 1) =>
  mcp.respond(JSON.stringify({ jsonrpc: "2.0", id, method, params })) as {
    result?: any;
    error?: { code: number };
  } | null;
const call = (name: string, args: object) =>
  send("tools/call", { name, arguments: args })?.result as {
    content: { text: string }[];
    isError?: boolean;
  };

describe("check_code", () => {
  it("points from an old name to the new one", () => {
    const problems = check(
      `import { DonutChart, ToggleGroup } from "@longplay/cartridge";
       <><DonutChart label="Spending" data={[]} /><ToggleGroup aria-label="Period" selectedKeys={["a"]} /></>`,
    );
    expect(problems.join("\n")).toContain("Use aria-label");
  });
  it("doesn't take a type for a component", () => {
    expect(
      check(
        `import { Canvas, type CanvasValue } from "@longplay/cartridge/canvas"; const now = useRef<CanvasValue>(start);`,
      ),
    ).toEqual([]);
  });
  it("accepts every example in the guide", () => {
    const examples = (
      library.components as { name: string; example: string; moreExamples: string[] }[]
    ).flatMap((c) =>
      [c.example, ...c.moreExamples]
        .filter(Boolean)
        .map((code) => ({ name: c.name, code })),
    );
    const allowsHtml = /<(dl|a|table)\b/;
    expect(
      examples
        .filter((e) => !allowsHtml.test(e.code))
        .flatMap((e) => check(e.code).map((p) => `${e.name} ${p}`)),
    ).toEqual([]);
  });
  it("finds wrong props and values, and says what to use", () => {
    expect(check('<Button variant="primary" onClick={save}>Save</Button>')).toEqual([
      '1: Button variant can\'t be "primary". Use solid, outline, ghost, link.',
      expect.stringContaining("onPress"),
    ]);
    expect(check("<Button\n  disabled>Save</Button>")).toEqual([
      "2: Button has no disabled. Use isDisabled.",
    ]);
    expect(check("<Button isIconOnly><X /></Button>")).toEqual([
      "1: Button with only an icon needs aria-label.",
    ]);
    expect(check("<Dialog>Hi</Dialog>")).toEqual(["1: Dialog needs title."]);
  });
  it("finds SVG and CSS words, both sides of a choice, and fields without a name", () => {
    expect(check('<Stack direction="row" spacing="sm">Hi</Stack>')).toEqual([
      "1: Stack has no direction. Use orientation.",
      "1: Stack has no spacing. Use gap.",
    ]);
    expect(check('<Text color="red">Hi</Text>')).toEqual([
      "1: Text has no color. Use tone.",
    ]);
    expect(
      check('<Button variant={isMain ? "primary" : "solid"}>Save</Button>'),
    ).toHaveLength(1);
    expect(check('<Button variant={isMain ? "outline" : "solid"}>Save</Button>')).toEqual(
      [],
    );
    expect(check("<TextField />")).toHaveLength(1);
    expect(
      check(
        'import { Editor } from "@longplay/cartridge/editor";\n<Editor colour="red" />',
      ),
    ).toContainEqual(expect.stringContaining("Editor has no colour"));
  });
  it("keeps CSS out of apps", () => {
    expect(check('<div className="row">Hi</div>')).toHaveLength(2);
    expect(check("<Card style={{ margin: 4 }}>Hi</Card>")).toHaveLength(1);
  });
  it("finds plain HTML and components that don't exist", () => {
    expect(check("<button>Save</button>")).toEqual([
      "1: Use Button instead of <button>.",
    ]);
    expect(
      check('import { Drawer } from "@longplay/cartridge";\nconst a = <Drawer />;'),
    ).toEqual([expect.stringContaining("Cartridge has no Drawer")]);
  });
  it("leaves other libraries, generics and comparisons alone", () => {
    expect(
      check(
        'import { Link } from "@tanstack/react-router";\nconst a = <Link to="/">Home</Link>;',
      ),
    ).toEqual([]);
    expect(
      check("const [a] = useState<Button | null>(null); if (a <b && c > d) go();"),
    ).toEqual([]);
  });
});

describe("MCP server", () => {
  it("introduces itself, and answers with a version it knows", () => {
    expect(
      send("initialize", { protocolVersion: "2025-03-26" })?.result.protocolVersion,
    ).toBe("2025-03-26");
    expect(
      send("initialize", { protocolVersion: "1999-01-01" })?.result.protocolVersion,
    ).toBe("2025-06-18");
  });
  it("lists its tools and stays quiet on notifications", () => {
    expect(send("tools/list")?.result.tools.map((t: { name: string }) => t.name)).toEqual(
      [
        "find_component",
        "get_component",
        "list_components",
        "get_guide",
        "get_example",
        "check_code",
      ],
    );
    expect(
      mcp.respond('{"jsonrpc":"2.0","method":"notifications/initialized"}'),
    ).toBeNull();
  });
  it("finds a component from plain words", () => {
    expect(
      call("find_component", { need: "ask before deleting something destructive" })
        .content[0]?.text,
    ).toContain("AlertDialog");
    expect(
      call("find_component", { need: "a panel from the side" }).content[0]?.text,
    ).toContain('Dialog placement="right"');
  });
  it.each([
    ["sticky toolbar", "Page"],
    ["search that stays visible while scrolling", "Page"],
    ["hide amounts", "UIProvider"],
    ["privacy", "UIProvider"],
    ["delete", "AlertDialog"],
    ["confirm delete", "AlertDialog"],
    ["no search results", "EmptyState"],
    ["edit form", "FormDialog"],
    ["filter by category", "TagGroup"],
    ["page title with subtitle and action button", "Page"],
    ["row of headline numbers", "Stat"],
    ["bar chart with budget line", "BarChart"],
    ["spending by month chart", "BarChart"],
    ["money input", "NumberField"],
    ["dropdown of actions", "MenuTrigger"],
    ["loading spinner", "Spinner"],
    ["week calendar with events by hour", "Schedule"],
  ])("puts the right component first for “%s”", (need, name) => {
    const { text } = call("find_component", { need }).content[0]!;
    expect(/^- (\w+):/m.exec(text)?.[1]).toBe(name);
  });
  it("describes types too", () => {
    expect(call("get_component", { names: ["ChartSeries"] }).content[0]?.text).toContain(
      "isDashed",
    );
  });
  it("describes components, and points to the right one", () => {
    const { text } = call("get_component", { names: ["Button", "Buton"] }).content[0]!;
    expect(text).toContain("`isPending");
    expect(text).toContain("Did you mean Button?");
  });
  it("reports bad requests instead of stopping", () => {
    expect(mcp.respond("nope").error.code).toBe(-32700);
    expect(send("nope")?.error?.code).toBe(-32601);
    expect(send("tools/call", { name: "nope" })?.error?.code).toBe(-32602);
    expect(call("get_component", {}).isError).toBe(true);
  });
});

describe("guides and page examples", () => {
  const pages = library.exampleNames as string[];
  it.each(["Forms", "Theming"])("%s uses real components", (topic) => {
    const text = library.getGuide(topic) as string;
    const blocks = [...text.matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1]!);
    expect(blocks.length).toBeGreaterThan(0);
    expect(blocks.flatMap(check)).toEqual([]);
  });
  it("names only tokens that exist", () => {
    const named = (library.getGuide("Theming") as string).match(/--ct-[a-z0-9-]+/g)!;
    expect(named.filter((token) => !tokens.includes(`${token}:`))).toEqual([]);
  });
  it("gives a whole page that passes its own check", () => {
    expect(pages.length).toBeGreaterThan(4);
    for (const name of pages)
      expect(check(call("get_example", { name }).content[0]!.text)).toEqual([]);
  });
  it("lists them without a name, and points to one from a search", () => {
    expect(call("get_example", {}).content[0]!.text).toContain("- dashboard:");
    expect(
      call("find_component", { need: "a long list to search" }).content[0]!.text,
    ).toContain("A whole page like it: long-list");
  });
});
