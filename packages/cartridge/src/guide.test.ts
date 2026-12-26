import ts from "typescript";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain script without types
import * as guide from "../scripts/guide.mjs";

interface Prop {
  name: string;
  type: string;
  isRequired: boolean;
  isOwn: boolean;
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
    expect(own.filter((p) => p.name === "color" && !p.isChart).map((p) => p.id)).toEqual(
      [],
    );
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

describe("every component", () => {
  const noElement =
    /Trigger$|^(UIProvider|ToastRegion|AlertDialog|ContextMenu|MenubarMenu|TreeItemCheckbox)$/;
  it("accepts ref and className", () => {
    const missing = components
      .filter((c) => !noElement.test(c.name) && !c.from.endsWith("/charts"))
      .filter(
        (c) => !["ref", "className"].every((n) => c.props.some((p) => p.name === n)),
      );
    expect(missing.map((c) => c.name)).toEqual([]);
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
