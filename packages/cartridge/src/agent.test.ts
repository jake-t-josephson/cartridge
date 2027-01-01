import { describe, expect, it } from "vitest";
import { mistakes } from "./agent-mistakes";
// @ts-expect-error a plain script without types
import * as checker from "../agent/check.mjs";
// @ts-expect-error a plain script without types
import * as library from "../agent/library.mjs";
// @ts-expect-error a plain script without types
import * as mcp from "../agent/mcp.mjs";
// @ts-expect-error a plain script without types
import * as tree from "../agent/tree.mjs";
// @ts-expect-error a plain script without types
import * as guide from "../scripts/guide.mjs";

const tokens = guide.readGuide("src/styles/tokens.css") as string;

interface Problem {
  line: number;
  rule: string;
  level: string;
  message: string;
  fix?: object;
}
const problemsIn = (code: string) => checker.checkCode(code) as Problem[];
const check = (code: string) =>
  problemsIn(code)
    .filter((p) => p.level === "error")
    .map((p) => `${p.line}: ${p.message}`);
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

describe("mistakes agents make", () => {
  it.each(mistakes)("finds %s, and nothing else", (_what, rule, code) => {
    expect([...new Set(problemsIn(code).map((p) => p.rule))]).toEqual([rule]);
  });
  it("knows the places of real components", () => {
    const places = tree.PLACES as Record<string, string[]>;
    const named = [...Object.keys(places), ...Object.values(places).flat()];
    expect(named.filter((name) => !library.isComponent(name))).toEqual([]);
  });
  it("leaves alone what it can't be sure about", () => {
    const fine = [
      "const Cells = () => <Stack><GridListCell>1</GridListCell></Stack>;",
      "const Items = () => <><MenuItem>1</MenuItem></>;",
      "const a = <MyTabs><Tab id='a'>A</Tab></MyTabs>;",
      "const a = <Dialog title='A'><MyGroup><Radio value='a'>A</Radio></MyGroup></Dialog>;",
      "const a = <DialogTrigger><Button>Open</Button>{dialog}</DialogTrigger>;",
      "const a = <DialogTrigger><Button>Open</Button><MyDialog /></DialogTrigger>;",
      "const a = <TextField label='Name' value={name} {...field} />;",
      "const a = <TextField label='Name' value={name} isReadOnly />;",
      "const a = <Page title='A' actions={isNew ? <Button onPress={a}>A</Button> : <Button onPress={b}>B</Button>}>Hi</Page>;",
      "const a = <Table aria-label='T'><TableHeader columns={columns}>{(c) => <Column>{c.name}</Column>}</TableHeader></Table>;",
      "const a = <Button onPress={a}><X /> {label}</Button>;",
    ];
    expect(fine.flatMap((code) => problemsIn(code).map((p) => p.message))).toEqual([]);
  });
  it("puts right only what can't change how the code works", () => {
    const fix = (code: string) =>
      checker.fixCode(code) as { code: string; count: number };
    expect(
      fix(
        `<Button variant="secondary" disabled={isBusy} onClick={() => save()}>Save</Button>`,
      ),
    ).toEqual({
      code: `<Button variant="outline" isDisabled={isBusy} onPress={() => save()}>Save</Button>`,
      count: 3,
    });
    expect(fix(`<Stack direction="row" spacing="sm">Hi</Stack>`).code).toBe(
      `<Stack orientation="horizontal" gap="sm">Hi</Stack>`,
    );
    for (const code of [
      "<Button onClick={(event) => event.preventDefault()}>Save</Button>",
      "<Button onClick={save}>Save</Button>",
      "<Button disabled isDisabled={isBusy} onPress={save}>Save</Button>",
      "<Stack spacing={4}>Hi</Stack>",
      "<Button variant={isMain ? 'primary' : 'outline'} onPress={save}>Save</Button>",
    ])
      expect(fix(code), code).toEqual({ code, count: 0 });
  });
  it("leaves nothing to fix after a fix", () => {
    for (const [what, , code] of mistakes) {
      const once = checker.fixCode(code) as { code: string };
      expect(checker.fixCode(once.code), what).toEqual({ code: once.code, count: 0 });
      expect(
        problemsIn(once.code).some((p) => p.fix),
        what,
      ).toBe(false);
    }
  });
});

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
  it("only lets a stylesheet set tokens", () => {
    const styles = (css: string) =>
      (checker.checkStyles(css) as { line: number; message: string }[]).map(
        (p) => `${p.line}: ${p.message.split(".")[0]}`,
      );
    expect(
      styles(
        `@import "@longplay/cartridge/styles.css";
         /* .card { color: red; } */
         @font-face { font-family: "Inter"; src: url(inter.woff2); }
         [data-cartridge="modern"] { --ct-primary: light-dark(#0f766e, #14857c); }`,
      ),
    ).toEqual([]);
    expect(
      styles(
        `@import "tailwindcss";
.tile:hover { color: red; --ct-bg: white }
@media (min-width: 40rem) {
  .ct-button { --mine: 2px; padding: 0 }
}`,
      ),
    ).toEqual([
      "1: Leave out other styles",
      "2: Leave out color",
      "4: Leave ",
      "4: Leave out --mine",
      "4: Leave out padding",
    ]);
  });
  it("points out a style tag", () => {
    expect(check("<style>{css}</style>")).toHaveLength(1);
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
  it("reads code, not comments, strings or words that look like code", () => {
    const clean = [
      "// <button>old</button>\nconst a = <Text>Hi</Text>;",
      "/* <Button disabled /> */ const a = <Stack>{/* don't <div> */}<Text>Don't</Text></Stack>;",
      'const a = "<button>"; const b = `<div>${"<p>"}</div>`;',
      "const r = /<div>['\"]/; const a = <Text>It's <Text isInline>4</Text></Text>;",
      "const wrap = <T,>(x: T) => x; const b = <T extends object>(x: T) => x;",
      'const a = <Text>{list.map((x) => `${x} "`)}</Text>;',
    ];
    expect(clean.flatMap(check)).toEqual([]);
  });
  it("reads tags inside props, templates, generics and after words with an apostrophe", () => {
    expect(
      check(
        "<Card title={<b>Don't</b>} actions={<Button disabled>Go</Button>}>Hi</Card>",
      ),
    ).toEqual([expect.stringContaining("isDisabled")]);
    expect(
      check("<Stack><Text>Don't</Text><Button disabled>Go</Button></Stack>"),
    ).toEqual([expect.stringContaining("isDisabled")]);
    expect(check("const a = `${<Button disabled>Go</Button>}`;")).toHaveLength(1);
    expect(
      check('<Select<Fruit> label="Fruit" disabled items={rows}>{row}</Select>'),
    ).toEqual([expect.stringContaining("isDisabled")]);
    expect(check("<Button // main\n  disabled>Go</Button>")).toEqual([
      "2: Button has no disabled. Use isDisabled.",
    ]);
  });
  it("says to put the words inside", () => {
    expect(check('<Switch label="Dark" />')).toEqual([
      "1: Switch has no label. Put the words inside it.",
    ]);
  });
  it("follows import * as", () => {
    expect(
      check(
        'import * as C from "@longplay/cartridge";\nconst a = <C.Button disabled>Go</C.Button>;\nconst b = <C.Drawer />;',
      ),
    ).toEqual([
      "2: Button has no disabled. Use isDisabled.",
      "3: Cartridge has no Drawer.",
    ]);
  });
  it("always ends, also on half a file", () => {
    const code = `import { Card } from "@longplay/cartridge"; const a = <Card title={\`a\`}>It's {b ? <Text size="sm">x</Text> : "y"}</Card>;`;
    for (let end = 0; end < code.length; end++) check(code.slice(0, end));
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

describe("what the check can be sure about", () => {
  const ours = (names: string, jsx: string, from = "") =>
    problemsIn(
      `import { ${names} } from "@longplay/cartridge${from}";\nexport const a = (${jsx});`,
    ).map((p) => p.message);

  it("wants a name on lists, tables and groups", () => {
    const list = (attrs: string) =>
      ours(
        "GridList, GridListItem",
        `<GridList${attrs}><GridListItem id="a">A</GridListItem></GridList>`,
      );
    expect(list("")).toEqual(["GridList needs an aria-label that says what is in it."]);
    expect(list(' aria-label="Trips"')).toEqual([]);
    expect(
      ours(
        "FieldRow, FieldRows, ToggleButton, ToggleGroup",
        '<FieldRows><FieldRow label="Who"><ToggleGroup><ToggleButton id="a">A</ToggleButton></ToggleGroup></FieldRow></FieldRows>',
      ),
    ).toEqual([]);
  });

  it("knows the tokens", () => {
    expect(
      ours("ColorSwatch", '<ColorSwatch value="var(--ct-chart-99)" />')[0],
    ).toContain("There is no token --ct-chart-99.");
    const css = (text: string) =>
      (checker.checkStyles(text) as Problem[]).map((p) => p.message);
    expect(css(":root { --ct-primry: red; }")).toEqual([
      "There is no token --ct-primry. Did you mean --ct-primary?",
    ]);
    expect(css(":root { --ct-primary: red; }")).toEqual([]);
  });

  it("finds a colour of your own in a chart's series", () => {
    const chart = (color: string) =>
      ours(
        "LineChart",
        `<LineChart aria-label="a" data={d} x={x} series={[{ key: "a", label: "A", y, color: "${color}" }]} />`,
        "/charts",
      );
    expect(chart("#ff0000")[0]).toContain("takes a chart colour");
    expect(chart("var(--ct-chart-2)")).toEqual([]);
  });

  it("raises no alarm about what may be fine", () => {
    expect(
      ours("Button", "<Button isIconOnly={false} onPress={go}>Save</Button>"),
    ).toEqual([]);
    expect(
      ours("Button", "<Button isIconOnly={isSmall} onPress={go}>Save</Button>"),
    ).toEqual([]);
    const tabs = (panels: string) =>
      ours(
        "Tab, TabList, TabPanel, Tabs",
        `<Tabs><TabList aria-label="t"><Tab id="a">A</Tab><Tab id="b">B</Tab></TabList><TabPanel id="a">a</TabPanel>${panels}</Tabs>`,
      );
    expect(tabs("")).toEqual(['No TabPanel has the id "b".']);
    expect(tabs("<MyPanel />")).toEqual([]);
    expect(tabs("{rest.map(panel)}")).toEqual([]);
    expect(
      ours(
        "Menu, MenuItem",
        '<Menu>{isOn ? <MenuItem id="a">On</MenuItem> : <MenuItem id="a">Off</MenuItem>}</Menu>',
      ),
    ).toEqual([]);
    expect(
      problemsIn(
        '/*\n import { Button } from "@mui/material";\n*/\nimport { Text } from "@longplay/cartridge";\n',
      ),
    ).toEqual([]);
  });

  it("names the component that does the same", () => {
    expect(ours("Accordion", "<Accordion />")[0]).toContain(
      "Did you mean DisclosureGroup?",
    );
  });
});

describe("the guide", () => {
  const rules = (guide.readGuide("llms.txt") as string).split("\n## Components")[0]!;
  it("only names props that exist", () => {
    const named = [...rules.matchAll(/`([A-Z]\w+) ([^`<]+)`/g)].flatMap((m) =>
      m[2]!
        .replace(/"[^"]*"|\{[^}]*\}/g, "")
        .split(/[\s=]+/)
        .filter((word) => /^[a-z]\w*$/.test(word))
        .map((prop) => [m[1]!, prop] as const),
    );
    expect(named.length).toBeGreaterThan(10);
    expect(named.filter(([name, prop]) => !library.accepts(name, prop))).toEqual([]);
  });
  it("only names components that exist, with the props its tables promise", () => {
    const names = [...rules.matchAll(/`([A-Z][a-z]\w+)`/g)].map((m) => m[1]!);
    const types = ["Key", "Selection", "SortDescriptor", "DateValue", "Set", "NaN"];
    expect(names.filter((n) => !library.isComponent(n) && !types.includes(n))).toEqual(
      [],
    );
    for (const line of rules.split("\n").filter((l) => /^\| .*such as/.test(l))) {
      const [what, ...props] = line.slice(2, -2).split(" | ");
      for (const [, name] of what!.matchAll(/`(\w+)`/g))
        for (const prop of props)
          expect(library.accepts(name, prop.replaceAll("`", "")), `${name} ${prop}`).toBe(
            true,
          );
    }
    const [, one] = /One of a kind: ([^.]*) have one `selectedKey`/.exec(rules)!;
    for (const [, name] of one!.matchAll(/`(\w+)`/g))
      expect(library.accepts(name, "selectedKey"), name).toBe(true);
  });
  it("lists every component in a file short enough to read first", () => {
    const text = guide.readGuide("llms.txt") as string;
    const all = library.components as { name: string }[];
    expect(all.filter((c) => !text.includes(`- \`${c.name}\`:`))).toEqual([]);
    expect(text.length).toBeLessThan(30_000);
    const list = library.listComponents() as string;
    expect(all.filter((c) => !list.includes(`- ${c.name}:`))).toEqual([]);
  });
  it("has the props of every component, also the editor and the canvas", () => {
    const all = library.components as { name: string; props: object[] }[];
    expect(
      all
        .filter((c) => c.props.length > 0)
        .filter((c) => !(library.getComponent(c.name) as string).includes("```tsx"))
        .map((c) => c.name),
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

const rulesIn = (jsx: string, names: string) =>
  problemsIn(`import { ${names} } from "@longplay/cartridge";\nconst a = ${jsx};`).map(
    ({ rule }) => rule,
  );

describe("the checker", () => {
  it("wants an id where React Aria would make one up", () => {
    const names =
      "Select, ListBoxItem, Table, TableBody, Row, Column, ToggleGroup, ToggleButton";
    expect(
      rulesIn(`<Select label="L"><ListBoxItem>Spanish</ListBoxItem></Select>`, names),
    ).toEqual(["needs-id"]);
    expect(
      rulesIn(
        `<Table aria-label="T" selectionMode="multiple"><TableBody>{rows.map((r) => <Row key={r.id}>x</Row>)}</TableBody></Table>`,
        names,
      ),
    ).toEqual(["needs-id"]);
    expect(
      rulesIn(
        `<Select label="L" items={rows}>{(r) => <ListBoxItem>{r.name}</ListBoxItem>}</Select>`,
        names,
      ),
    ).toEqual([]);
    expect(
      rulesIn(
        `<ToggleGroup aria-label="T"><ToggleButton id="a">A</ToggleButton></ToggleGroup>`,
        names,
      ),
    ).toEqual([]);
  });

  it("knows every export, also the ones that aren't tags", () => {
    const [problem] = problemsIn(
      `import { toast, type ButtonProps, useScopeAttrs } from "@longplay/cartridge";\ntoast("Saved");`,
    );
    expect(problem!.message).toContain("toastQueue");
    expect(rulesIn("1", "toastQueue, cx, type Anything")).toEqual([]);
  });

  it("doesn't call a few shared letters a near miss", () => {
    expect(library.closest("to", ["autoFocus"])).toBeUndefined();
    expect(library.closest("expand", ["isExpanded"])).toBe("isExpanded");
  });
});
