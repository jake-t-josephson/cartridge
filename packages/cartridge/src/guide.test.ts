import ts from "typescript";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain script without types
import * as guide from "../scripts/guide.mjs";

interface Prop {
  name: string;
  type: string;
  isRequired: boolean;
  isOwn: boolean;
  isHtml: boolean;
  description: string;
}
interface Component {
  name: string;
  from: string;
  isComponent: boolean;
  description: string;
  example: string;
  props: Prop[];
}

// @ts-expect-error Vitest adds it
const testFiles = import.meta.glob("./**/*.test.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});
const all = guide.readComponents() as Component[];
const components = all.filter((c) => c.isComponent);
const own = components.flatMap((c) =>
  c.props
    .filter((p) => p.isOwn)
    .map((p) => ({
      ...p,
      isChart: c.from.endsWith("/charts"),
      id: `${c.name}.${p.name}`,
    })),
);
const words = (type: string) => [...type.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);
const outside = (name: string, allowed: string[]) =>
  own
    .filter((p) => p.name === name && words(p.type).some((w) => !allowed.includes(w)))
    .map((p) => `${p.id}: ${p.type}`);

describe("vocabulary", () => {
  it("uses the same words for tone, variant, size and placement", () => {
    expect(outside("tone", ["neutral", "info", "success", "warning", "danger"])).toEqual(
      [],
    );
    expect(outside("variant", ["solid", "outline", "ghost", "link"])).toEqual([]);
    expect(outside("size", ["sm", "md", "lg", "xs", "xl"])).toEqual([]);
    expect(
      own
        .filter((p) =>
          ["side", "position", "kind", "status", "level", "as", "icon"].includes(p.name),
        )
        .map((p) => p.id),
    ).toEqual([]);
  });
  it("shows every label, and names the rest with aria-label", () => {
    expect(
      own
        .filter((p) => p.name === "label" && !p.type.includes("ReactNode"))
        .map((p) => p.id),
    ).toEqual([]);
  });
  it("only takes a colour where it is a chart colour", () => {
    expect(
      own
        .filter((p) => p.name === "color" && !p.isChart)
        .filter((p) => !/chart colour/i.test(p.description))
        .map((p) => p.id),
    ).toEqual([]);
    expect(own.filter((p) => /^background/.test(p.name)).map((p) => p.id)).toEqual([]);
  });
  it("says minValue and maxValue, and measures with width and height", () => {
    expect(
      own
        .filter((p) => ["min", "max", "minimum", "maximum"].includes(p.name))
        .map((p) => p.id),
    ).toEqual([]);
    expect(
      own.filter((p) => p.name === "size" && p.type === "number").map((p) => p.id),
    ).toEqual([]);
  });
  it("names on/off options is…, show…, allows… or default…", () => {
    expect(
      own
        .filter(
          (p) =>
            p.type === "boolean" && !/^(is|show|allows|default|should)[A-Z]/.test(p.name),
        )
        .map((p) => p.id),
    ).toEqual([]);
  });
  it("reports changes with onChange and onPress, never onClick or onSomethingChange of its own", () => {
    expect(
      own
        .filter((p) => /^on(Click|Select|PageChange|Close|Toggle)$/.test(p.name))
        .map((p) => p.id),
    ).toEqual([]);
  });
});

const drift = (
  isWrong: (has: (name: string) => boolean, component: Component) => boolean,
  except: Record<string, string> = {},
) =>
  components
    .filter((c) => c.example && !(c.name in except))
    .filter((c) =>
      isWrong((name) => c.props.some((p) => p.name === name && !p.isHtml), c),
    )
    .map((c) => c.name);

describe("one way to do each thing", () => {
  it("reads what you fill in or pick with value, defaultValue and onChange", () => {
    expect(
      drift(
        (has) =>
          has("onChange") &&
          !(has("value") && has("defaultValue")) &&
          !(has("isSelected") && has("defaultSelected")),
        {
          FileButton: "a file can't be given back",
          FileField: "a file can't be given back",
          ImageField: "a file can't be given back, so it takes the address as src",
          Editor: "keeps its own document",
          Canvas: "keeps its own document",
        },
      ),
    ).toEqual([]);
    expect(drift((has) => has("onChange") && has("onSelectionChange"))).toEqual([]);
  });
  it("reads the picked rows of a list with selectedKeys, and the picked part with selectedKey", () => {
    expect(
      drift(
        (has) =>
          has("onSelectionChange") &&
          !(has("selectedKeys") && has("defaultSelectedKeys")) &&
          !(has("selectedKey") && has("defaultSelectedKey")),
      ),
    ).toEqual([]);
  });
  it("opens and closes with isOpen and onOpenChange", () => {
    expect(
      drift((has) => has("isOpen") !== has("onOpenChange"), {
        ComboBox: "opens as people type",
        SidePanel: "is on the page only while it is open",
      }),
    ).toEqual([]);
    expect(
      drift(
        (has) => has("onExpandedChange") && !has("isExpanded") && !has("expandedKeys"),
      ),
    ).toEqual([]);
    expect(
      drift((has) => has("trigger"), {
        Popover: "names how it was opened",
        TooltipTrigger: "says what shows it",
      }),
    ).toEqual([]);
  });
  it("gives every field a label, a description, an error and a size", () => {
    expect(
      drift(
        (has) =>
          has("errorMessage") &&
          !["label", "description", "size", "isInvalid", "isRequired"].every(has),
        {
          Attachment: "a file that couldn't be sent, not something to fill in",
          Calendar: "always open, and named by what is around it",
          CheckboxGroup: "its boxes have one size",
          FileField: "you hold and check its files, and its button has one size",
          RadioGroup: "its options have one size",
          TitleField: "looks like a heading, so its name is only an aria-label",
        },
      ),
    ).toEqual([]);
  });
  it("takes items the same way in every list", () => {
    expect(
      drift(
        (has, c) =>
          has("items") &&
          !has("dependencies") &&
          c.props.some((p) => p.name === "items" && p.type.startsWith("Iterable")),
      ),
    ).toEqual([]);
    expect(
      drift((has) => has("onLoadMore") && !(has("items") && has("isPending"))),
    ).toEqual([]);
    const long = components.filter((c) =>
      c.props.some((p) => p.name === "isVirtualized"),
    );
    expect(long.map((c) => c.name).sort()).toEqual([
      "GridList",
      "ListBox",
      "Table",
      "Tree",
    ]);
  });
  it("gives every chart data, with formatValue to write its values", () => {
    expect(
      drift(
        (has, c) =>
          c.from.endsWith("/charts") &&
          !["data", "formatValue", "isSensitive"].every(has),
        { ChartFrame: "you draw in it", Sparkline: "shows no values" },
      ),
    ).toEqual([]);
  });
  it("describes every prop", () => {
    expect(
      components.flatMap((c) =>
        c.props
          .filter((p) => guide.isListed(p) && !p.description)
          .map((p) => `${c.name}.${p.name}`),
      ),
    ).toEqual([]);
  });
  it("names the parts of an item with the same words", () => {
    const shapes = (guide.readShapes() as { text: string }[])
      .map((s) => s.text)
      .filter((s) => !/^### (ScreenAction|ActionTool) /.test(s))
      .join("\n");
    expect(shapes).not.toMatch(/`(name|image|icon|caption|heading|subtitle)\??: /);
  });
});

describe("every component", () => {
  const noElement =
    /Trigger$|^(UIProvider|ToastRegion|AlertDialog|ContextMenu|MenubarMenu|TreeItemCheckbox|Screen)$/;
  it("accepts ref and className", () => {
    const missing = components
      .filter((c) => !noElement.test(c.name) && !c.from.endsWith("/charts"))
      .filter(
        (c) => !["ref", "className"].every((n) => c.props.some((p) => p.name === n)),
      );
    expect(missing.map((c) => c.name)).toEqual([]);
  });
  it("is used in a test, not only shown", () => {
    const tests = Object.entries(testFiles as Record<string, string>)
      .filter(([file]) => !file.includes("/examples."))
      .map(([, code]) => code)
      .join("\n");
    expect(
      components
        .filter((c) => /^[A-Z][a-z]|^UI/.test(c.name))
        .filter((c) => !new RegExp(`<${c.name}[\\s/>]`).test(tests))
        .map((c) => c.name),
    ).toEqual([]);
  });
  it("says when to use it, with an example", () => {
    expect(
      components.filter((c) => !c.description || !c.example).map((c) => c.name),
    ).toEqual([]);
    expect(all.filter((c) => !c.description).map((c) => c.name)).toEqual([]);
  });
});

describe("guide", () => {
  it("has examples that type-check", () => {
    const dir = `${guide.root as string}/src/__examples__`;
    const files = new Map(
      (guide.exampleFiles(all) as { name: string; code: string }[]).map((f) => [
        `${dir}/${f.name}.tsx`,
        f.code,
      ]),
    );
    const config = ts.parseJsonConfigFileContent(
      ts.readConfigFile(`${guide.root as string}/tsconfig.json`, (f) =>
        ts.sys.readFile(f),
      ).config,
      ts.sys,
      guide.root as string,
    );
    const host = ts.createCompilerHost(config.options);
    const { readFile, fileExists, getSourceFile } = host;
    host.fileExists = (f) => files.has(f) || fileExists(f);
    host.readFile = (f) => files.get(f) ?? readFile(f);
    host.getSourceFile = (f, ...rest) => {
      const code = files.get(f);
      return code === undefined
        ? getSourceFile(f, ...rest)
        : ts.createSourceFile(f, code, ts.ScriptTarget.Latest);
    };
    const program = ts.createProgram(
      [...files.keys()],
      { ...config.options, noEmit: true },
      host,
    );
    const problems = [...files.keys()]
      .flatMap((f) => program.getSemanticDiagnostics(program.getSourceFile(f)))
      .map(
        (d) =>
          `${d.file?.fileName.split("/").at(-1) ?? ""}: ${ts.flattenDiagnosticMessageText(d.messageText, " ").slice(0, 200)}`,
      );
    expect(files.size).toBeGreaterThan(80);
    expect(problems).toEqual([]);
  }, 60_000);

  it("never prints paths from the machine that built it", () => {
    for (const content of Object.values(
      guide.buildGuide(all) as Record<string, string>,
    )) {
      expect(content).not.toMatch(/import\(|\/Users\/|\/home\/|node_modules\/\./);
    }
  });

  it("is up to date (run `pnpm guide`)", () => {
    for (const [name, content] of Object.entries(
      guide.buildGuide(all) as Record<string, string>,
    )) {
      expect(guide.readGuide(name) === content, name).toBe(true);
    }
  });
});
