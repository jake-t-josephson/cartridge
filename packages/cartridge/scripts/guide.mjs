import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { readExamples } from "../agent/examples.mjs";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src") + path.sep;
const ENTRIES = {
  "@longplay/cartridge": path.join(src, "index.ts"),
  "@longplay/cartridge/charts": path.join(src, "charts/index.ts"),
  "@longplay/cartridge/editor": path.join(src, "editor/index.ts"),
  "@longplay/cartridge/canvas": path.join(src, "canvas/index.ts"),
  "@longplay/cartridge/screen": path.join(src, "screen/index.ts"),
};
const NOISE =
  /^(aria-|data-|on(?!(Press|Change|Action|Submit|Clear|SelectionChange|OpenChange|SortChange|ExpandedChange|InputChange|Remove|RowAction|ChangeEnd)$)|form(Action|EncType|Method|NoValidate|Target)?$|slot$|translate$|render$|dir$|lang$|hidden$|inert$|key$|ref$|style$|className$|children$|id$|dangerously|inputRef$|preventFocusOnPress|isEntering$|isExiting$|arrowRef$|scrollRef$|boundaryElement$|arrowBoundaryOffset$|getTargetRect$|containerPadding$|shouldUpdatePosition$|shouldSkipAnimation$|allowsArrowNavigation$|elementType$|routerOptions|ping|referrerPolicy|UNSTABLE|suppressHydration|excludeFromTabOrder)/;

const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile).config,
  ts.sys,
  root,
);
const program = ts.createProgram(Object.values(ENTRIES), {
  ...config.options,
  noEmit: true,
});
const checker = program.getTypeChecker();
const text = (parts) => ts.displayPartsToString(parts).trim();
const flags =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope |
  ts.TypeFormatFlags.WriteArrowStyleSignature;

function printType(prop, declared, type, at) {
  const written = declared?.type?.getText().replace(/\s+/g, " ");
  if (declared && declared.getSourceFile().fileName.startsWith(src) && written)
    return written;
  const names = [
    ...new Set(
      (type.isUnion() ? type.types : [type]).map(
        (t) => t.aliasSymbol?.name ?? t.symbol?.name,
      ),
    ),
  ];
  const whole = checker.getTypeOfSymbolAtLocation(prop, at);
  if (names.includes("ReactPortal") || whole.aliasSymbol?.name === "ReactNode")
    return "ReactNode";
  return checker
    .typeToString(type, at, flags)
    .replace(/import\("[^"]*"\)\./g, "")
    .replace(/\bReact\./g, "")
    .replace(/\s+/g, " ");
}

function readDefault(prop, declaration) {
  const names = declaration.parameters?.[0]?.name;
  const own =
    names &&
    ts.isObjectBindingPattern(names) &&
    names.elements
      .find((e) => (e.propertyName ?? e.name).getText() === prop.name)
      ?.initializer?.getText();
  const said =
    own || text(prop.getJsDocTags(checker).find((t) => t.name === "default")?.text);
  return /^(["'].*["']|true|false|-?\d+(\.\d+)?)$/.test(said)
    ? said.replaceAll(/^["']|["']$/g, "")
    : undefined;
}

const ORDER = [
  "none",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "solid",
  "outline",
  "ghost",
  "link",
  "neutral",
  "info",
  "success",
  "warning",
  "danger",
];
const inOrder = (values) =>
  values.every((v) => ORDER.includes(v))
    ? values.toSorted((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
    : values;

function readProps(symbol, declaration) {
  const parameter = checker
    .getTypeOfSymbolAtLocation(symbol, declaration)
    .getCallSignatures()[0]?.parameters[0];
  if (!parameter) return [];
  const type = checker.getTypeOfSymbolAtLocation(parameter, declaration);
  const forms = type.isUnion() ? type.types : [type];
  const isUsed = (p) =>
    !(checker.getTypeOfSymbolAtLocation(p, declaration).flags & ts.TypeFlags.Undefined);
  const byName = new Map();
  for (const p of forms.flatMap((f) => checker.getPropertiesOfType(f)).filter(isUsed))
    byName.set(p.name, [...(byName.get(p.name) ?? []), p]);
  return [...byName.values()].map((same) => {
    const p = same.find((s) => s.getDocumentationComment(checker).length) ?? same[0];
    const d = p.declarations?.[0];
    let of = checker.getTypeOfSymbolAtLocation(p, declaration);
    if (p.flags & ts.SymbolFlags.Optional) of = checker.getNonNullableType(of);
    const isAny = Boolean(of.flags & ts.TypeFlags.TypeParameter);
    if (isAny) of = checker.getBaseConstraintOfType(of) ?? of;
    const isOnOff = same.every((s) =>
      /^(true|false|boolean)$/.test(
        checker.typeToString(
          checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(s, declaration)),
        ),
      ),
    );
    const words = same.flatMap((s) => {
      const own = checker.getNonNullableType(
        checker.getTypeOfSymbolAtLocation(s, declaration),
      );
      return own.isUnion() ? own.types : [own];
    });
    const isWords =
      (of.isUnion() || same.length > 1) &&
      (isAny ? of.types : words).every((t) => t.isStringLiteral());
    return {
      name: p.name,
      type: isWords
        ? inOrder([...new Set((isAny ? of.types : words).map((t) => t.value))])
            .map((v) => JSON.stringify(v))
            .join(" | ")
        : isOnOff
          ? "boolean"
          : printType(p, isAny ? undefined : d, of, declaration),
      isRequired:
        same.length === forms.length &&
        same.every((s) => !(s.flags & ts.SymbolFlags.Optional)),
      isOwn: Boolean(d?.getSourceFile().fileName.startsWith(src)),
      isHtml: Boolean(d?.getSourceFile().fileName.includes("@types/react")),
      description: text(p.getDocumentationComment(checker)),
      default: readDefault(p, declaration),
    };
  });
}

export function readComponents() {
  return Object.entries(ENTRIES).flatMap(([from, file]) =>
    checker
      .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file)))
      .flatMap((exported) => {
        const symbol =
          exported.flags & ts.SymbolFlags.Alias
            ? checker.getAliasedSymbol(exported)
            : exported;
        if (!(symbol.flags & ts.SymbolFlags.Value)) return [];
        const declaration = symbol.valueDeclaration;
        const isComponent = /^[A-Z][a-z]|^UI/.test(exported.name);
        const [example = "", ...moreExamples] = symbol
          .getJsDocTags(checker)
          .filter((t) => t.name === "example")
          .map((t) => text(t.text));
        return [
          {
            name: exported.name,
            group: declaration
              .getSourceFile()
              .fileName.slice(src.length)
              .split("/")
              .at(-2),
            from,
            isComponent,
            description: text(symbol.getDocumentationComment(checker)),
            example,
            moreExamples,
            props: isComponent ? readProps(symbol, declaration) : [],
          },
        ];
      }),
  );
}

const exportedNames = () => [
  ...new Set(
    Object.values(ENTRIES).flatMap((file) =>
      checker
        .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file)))
        .map(({ name }) => name),
    ),
  ),
];

export function readShapes() {
  return Object.entries(ENTRIES).flatMap(([from, file]) =>
    checker
      .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file)))
      .flatMap((exported) => {
        const symbol =
          exported.flags & ts.SymbolFlags.Alias
            ? checker.getAliasedSymbol(exported)
            : exported;
        if (!(symbol.flags & ts.SymbolFlags.Interface) || /Props$/.test(exported.name))
          return [];
        const fields = checker
          .getPropertiesOfType(checker.getDeclaredTypeOfSymbol(symbol))
          .map((f) => {
            const about = text(f.getDocumentationComment(checker));
            return `- \`${f.declarations[0].getText().replace(/;$/, "")}\`${about ? ` — ${about}` : ""}`;
          });
        return [
          {
            from,
            text: `### ${exported.name} (type)\n\n${text(symbol.getDocumentationComment(checker))}\n\n${fields.join("\n")}`.replace(
              /\n{3,}/g,
              "\n\n",
            ),
          },
        ];
      }),
  );
}

export function exampleFiles(components) {
  return components
    .flatMap((c) =>
      [c.example, ...c.moreExamples]
        .filter(Boolean)
        .map((example, i) => ({ name: `${c.name}${i || ""}`, example })),
    )
    .map((c) => {
      const imports = Object.keys(ENTRIES).flatMap((from) => {
        const names = components
          .filter(
            (o) =>
              o.from === from &&
              new RegExp(`\\b${o.name}\\b`).test(c.example.replace(/"[^"]*"/g, "")),
          )
          .map((o) => o.name);
        return names.length
          ? [
              `import { ${names.join(", ")} } from "${ENTRIES[from].replace(/\.ts$/, "")}";`,
            ]
          : [];
      });
      if (/\bparseDate\(/.test(c.example))
        imports.push('import { parseDate } from "@internationalized/date";');
      return {
        name: c.name,
        code: `${imports.join("\n")}\nexport const example = (\n${c.example}\n);\n`,
      };
    });
}

const tokens = [
  ...new Set(
    readFileSync(path.join(src, "styles/tokens.css"), "utf8")
      .match(/^\s*--ct-[\w-]+(?=:)/gm)
      .map((t) => t.trim()),
  ),
];
const TOKEN_GROUPS = {
  Colour:
    /^--ct-(bg|surface|raised|field|box$|fg|rule|outline|link|primary|on-primary|danger|accent|success|delta)/,
  Space: /^--ct-space/,
  Text: /^--ct-(text|font|weight|leading|label)/,
  Shape: /^--ct-(radius|shadow$)/,
  Charts: /^--ct-chart-\d$/,
};
const TOKENS = Object.entries(TOKEN_GROUPS)
  .map(
    ([name, match]) =>
      `- ${name}: ${tokens
        .filter((t) => match.test(t))
        .map((t) => `\`${t}\``)
        .join(", ")}`,
  )
  .join("\n");

const EXAMPLES = readExamples()
  .map(({ name, description }) => `- \`${name}\`: ${description}`)
  .join("\n");

const RULES = `# Cartridge

> React components with one word for one idea, built on React Aria Components with plain CSS. Keyboard, focus and screen reader support is included.

## Set up

\`\`\`tsx
import "@longplay/cartridge/styles.css";
import { ToastRegion, UIProvider } from "@longplay/cartridge";

<UIProvider theme="system"><App /><ToastRegion /></UIProvider>
\`\`\`

Charts come from \`@longplay/cartridge/charts\` and also need the \`@visx/*\` packages. \`Editor\` comes from \`@longplay/cartridge/editor\` and needs the \`@tiptap/*\` packages. \`Canvas\` comes from \`@longplay/cartridge/canvas\` and needs \`@xyflow/react\` and \`html-to-image\`. \`Screen\` comes from \`@longplay/cartridge/screen\` and needs nothing more.

## Before you use a component

This file lists every component in one line. Read its props and examples first: \`npx cartridge docs Button Dialog\`, \`get_component\` on the MCP server, or its part of \`llms-full.txt\`. Never guess a prop. Afterwards run \`npx cartridge check --changed\`.

## Words that mean the same everywhere

- \`tone\` is what it means: neutral, info, success, warning, danger. Buttons only take neutral and danger.
- \`variant\` is how strong it looks: solid, outline, ghost, link. Buttons default to solid. Never use it for meaning.
- \`size\` is sm, md or lg. Defaults to md. \`Badge\` has no lg; \`Text\` and \`Avatar\` also have xs and xl.
- \`gap\` is the space between things: none, xs, sm, md, lg or xl.
- \`title\`, \`description\` and \`actions\` are the heading of a \`Page\`, \`Section\`, \`Card\` or \`EmptyState\`. \`detail\` is a short value on the right of a title.
- \`placement\` is where it appears: top, bottom, left or right. Things that open beside a button also take \`start\` or \`end\`, as in \`bottom end\`.
- On/off options start with \`is\`, \`show\` or \`allows\`: \`isDisabled\`, \`showArrow\`.
- Pressing is \`onPress\`, not onClick. \`onChange\` gives you the value, not an event.
- \`label\` is always visible. A name only for screen readers is \`aria-label\`, on charts and calendars too.
- Fields take \`label\`, \`description\`, \`errorMessage\` and \`isInvalid\`.
- Things in a list have the same parts everywhere: \`title\` or \`label\`, \`detail\`, \`description\` and \`picture\`. Never name, text or icon.
- A button inside a component is named by \`…Label\` and runs \`on…\`: \`confirmLabel\` with \`onConfirm\`, \`actionLabel\` with \`onAction\`. \`onCreate\` makes something new. \`format…\` turns a value into words.
- Lists take children, or \`items\` with a function: \`<Select items={rows}>{(row) => <ListBoxItem>{row.name}</ListBoxItem>}</Select>\`. Each item needs an \`id\`.
- A thick bottom edge means you can press it. Fields look sunk, and boxes such as \`Card\` have a thin border. Don't add an edge to anything else.
- Icons are children. There is no icon prop and no \`as\` prop.

## Three ways to hold something

Every component uses one of these, by what it does. Leave the first prop out and use the \`default…\` one when nothing else needs to know.

| It is | Hold it with | Start it with | Hear about it with |
|---|---|---|---|
| Filled in or chosen, such as \`TextField\`, \`Select\`, \`ToggleGroup\`, \`Pagination\` | \`value\` | \`defaultValue\` | \`onChange\` |
| Rows you pick, such as \`GridList\`, \`Table\`, \`Menu\`, \`TagGroup\` | \`selectedKeys\` | \`defaultSelectedKeys\` | \`onSelectionChange\` |
| Open or shut, such as \`Dialog\`, \`Popover\`, \`MenuTrigger\` | \`isOpen\` | \`defaultOpen\` | \`onOpenChange\` |

- One of a kind: \`Tabs\` and \`BarChart\` have one \`selectedKey\`. \`Checkbox\`, \`Radio\`, \`Switch\` and \`ToggleButton\` have \`isSelected\`. \`Disclosure\` has \`isExpanded\`.
- \`selectionMode="multiple"\` picks several. \`value\` is then an array.
- To open something from a button, put both in its trigger: \`DialogTrigger\` for \`Dialog\`, \`FormDialog\`, \`AlertDialog\` and \`Popover\`, \`MenuTrigger\` for \`Menu\`. To open it from anywhere else, use \`isOpen\`.

## Long lists

- \`isVirtualized\` on \`GridList\`, \`ListBox\`, \`Table\` and \`Tree\` draws only the rows in view. Use it above a few hundred rows.
- \`onLoadMore\` gets the next rows as people near the end. Set \`isPending\` while they load, and leave \`onLoadMore\` out when there are no more. They go where \`items\` goes: on the list, or on \`TableBody\`.
- When rows show something besides their own item, name it in \`dependencies\`, or they keep the old one.

## Values you get back

Import these types from \`react-aria-components\`: \`Key\`, \`Selection\`, \`SortDescriptor\`, \`DateValue\`.

- \`onSelectionChange\` gives a \`Selection\`: the word \`"all"\` or a \`Set\` of ids. Handle both. Charts and \`Tabs\` give one key.
- \`Select\`, \`ComboBox\` and \`ToggleGroup\` give the chosen \`id\` or null, and an array of them with \`selectionMode="multiple"\`. \`DatePicker\` gives a \`DateValue\` or null, and \`TimeField\` a time or null. An empty \`NumberField\` gives \`NaN\`.
- With \`items\`, each item's own \`id\` is used, so you don't repeat it on the row.

## Forms

Use a plain \`<form onSubmit>\` with a \`Button type="submit"\`. Give fields a \`name\` and \`isRequired\`, and the browser checks them and shows the message. To check yourself, set \`isInvalid\` and \`errorMessage\`. A \`Dialog\` forgets what was typed when it closes, unless you keep the state outside it. More in \`guides/forms.md\`.

## Layout

You shouldn't need CSS or utility classes to build a page. Nest these:

\`\`\`tsx
<AppShell sidebar={<Sidebar title="Loot">…</Sidebar>}>
  <Page title="Investments" actions={<Button>Add</Button>}>
    <Card><Grid columns={3}><Stat label="Total" value="$8,210" />…</Grid></Card>
    <Grid columns="main-side">
      <Card title="Mix"><Stack gap="sm">…</Stack></Card>
      <Card title="Accounts" isPadded={false}><GridList isDivided aria-label="Accounts">…</GridList></Card>
    </Grid>
  </Page>
</AppShell>
\`\`\`

- \`Page\` spaces its children. \`Stack\` spaces things in a row or column, \`Grid\` in columns.
- Put a \`GridList\` straight inside \`Card isPadded={false}\` or \`Disclosure isPadded={false}\`, and its rows reach the edges.
- Mark amounts \`isSensitive\` on \`Text\`, \`Stat\`, \`Meter\`, \`NumberField\` and the charts, and \`UIProvider isPrivate\` blurs them all.

## Tokens

${TOKENS}

## Rules

- No \`className\`, \`style\`, CSS files or hex colours in an app. The checker reports them, also in a stylesheet. If a page needs CSS, something is missing in Cartridge: say so. Tokens are for a drawing or a component that Cartridge doesn't have.
- Everything without visible text needs \`aria-label\`.
- Never let colour alone carry the meaning: say it in words too.
- Don't build a dialog, menu, tooltip or field by hand. If something is missing, say so.

## Whole pages

Start from the one closest to what you need; \`guides/shells.md\` helps to pick. They are in \`examples\`, and \`get_example\` or \`npx cartridge example <name>\` prints one.

${EXAMPLES}

Changing colours, letters or shape for a whole app is in \`guides/theming.md\`.

## Which one

| You want | Use |
|---|---|
| A live example of a component, with its code / a small picture of one | \`Preview variant="outline" code\` / \`Preview size="sm"\` |
| The frame of an app / a page with its title and actions | \`AppShell\` with \`Sidebar\` / \`Page\` |
| Things in a row or column / in equal columns | \`Stack\` / \`Grid\` |
| A titled part of a page: in a box / without one | \`Card title\` / \`Section\` |
| Words / one headline number / facts about one thing | \`Text\` / \`Stat\` / \`DescriptionList\` |
| Many things: with columns / as rows / as plain choices | \`Table\` / \`GridList\` / \`ListBox\` |
| A table with totals, wider columns or a fixed heading | \`TableFooter\` / \`Table allowsResizing\` / \`Table maxHeight\`, more in \`guides/tables.md\` |
| A list beside what you pick from it | \`Grid columns="side-main"\` with \`GridList selectionMode="single" selectionBehavior="replace"\` |
| Pick several rows, then act on them | \`GridList allowsHoldToSelect\` with \`ActionBar\` |
| Nothing to show yet, or no search results | \`EmptyState\` |
| Search and filters that stay visible (sticky) while scrolling | \`Page toolbar\` |
| An edit form / money or another number / a date / a time of day | \`FormDialog\` / \`NumberField\` / \`DatePicker\` / \`TimeField\` |
| Several from a long list, in a form / with search | \`Select selectionMode="multiple"\` / \`ComboBox selectionMode="multiple"\` |
| Hundreds of rows / rows that arrive in parts | \`isVirtualized\` / \`onLoadMore\` on the list |
| Hide amounts, for privacy | \`UIProvider isPrivate\`, with \`isSensitive\` on the amounts |
| Do something / go somewhere | \`Button\` / \`Button href\`, or \`Link\` in a sentence |
| The links of an app: along the top / down the side | \`NavigationMenu\` / \`NavigationMenu orientation="vertical"\` |
| A panel from the side | \`Dialog placement="right"\` |
| Ask before something destructive / let people take it back instead | \`AlertDialog tone="danger"\` in a \`DialogTrigger\` / \`toastQueue.add\` with \`actionLabel="Undo"\` |
| A small panel by a button | \`DialogTrigger\` with \`Popover\` |
| A list of actions / the same on right-click / from the bottom of a phone | \`MenuTrigger\` with \`Menu\` / \`ContextMenu\` / \`MenuDrawer\` |
| Buttons that each act / buttons where one stays on | \`ButtonGroup\` / \`ToggleGroup\`. Set \`size\` on the group |
| Several of a few, in a form / as a filter | \`CheckboxGroup\` / \`TagGroup selectionMode="multiple"\` |
| One of a few / one of many / search many | \`RadioGroup\` / \`Select\` / \`ComboBox\` |
| Applies at once / applies on save | \`Switch\` / \`Checkbox\` |
| Pick a colour from a set / show the one picked | \`ColorSwatchPicker\` / \`ColorSwatch\` |
| A status / a message on the page / a passing message | \`Badge\` / \`Alert\` / \`toastQueue\` |
| A level / work in progress | \`Meter\` / \`ProgressBar\` |
| A calendar of events by hour / of whole weeks / as a list by day | \`Schedule\` / \`ScheduleMonth\` / \`ScheduleList\` |
| One item opened beside its list | \`SidePanel\` |
| Projects from one day to another, side by side | \`Timeline\` |
| Copy a link or another text | \`CopyButton\` |
| Code to read or copy / what changed in code or plain text / in several files | \`CodeBlock\` / \`Diff\` / \`DiffList\` |
| What changed in a page made with \`Editor\` | \`DocumentDiff\` |
| Text someone or an agent wrote in Markdown / letting people write it | \`Markdown\` / \`Editor\` |
| Long text to read, with parts to pick or highlight, such as verses or a transcript | \`Reader\` with \`ActionBar\` |
| An email, or other HTML from someone you don't know | \`HtmlContent\`, with \`hasWebImages\` to offer its pictures |
| A conversation with an agent or a person | \`Chat\` with \`ChatMessage\` and \`ChatInput\` |
| The pages an answer is based on / things to ask next | \`ChatMessage sources\` / \`ChatInput suggestions\` |
| A plan, a form in parts or a parcel on its way, step by step | \`Steps\` with \`Step\` |
| What an agent did / asking before it does something | \`ChatStep\` / \`ChatStep onApprove onDeny\`, with a \`Diff\` inside |
| Everything agents want to do that waits for a yes / what was done, with Undo | \`ApprovalList\` / \`ActionHistory\` |
| How much an agent may do by itself | \`LevelSelect\` in \`FieldRows\` |
| A screen an agent writes as data / something both people and agents can do | \`Screen\` / \`defineAction\`, more in \`guides/agents.md\` |
| A few questions an agent asks before it starts, one at a time | \`Questionnaire\` |
| A file with a message or a task, and how far it is sent | \`Attachment\` |
| A password / the code from a message, to sign in | \`TextField type="password"\` / \`OneTimeCodeField\` |
| Tags people make up / files to drop / a number of stars | \`ComboBox onCreate\` / \`FileField\` / \`RatingField\` |
| Two parts with a line between them to drag (resize) | \`SplitView\` |
| Swipe between weeks, months or pages on a phone | \`SwipeView\` |
| Per month, with a budget line / over time / parts / ranked | \`BarChart\` / \`LineChart\` / \`DonutChart\` / \`BarList\` |
| Two amounts against each other / two lists / the shape of a few measures | \`ScatterChart\` / \`Heatmap\` / \`RadarChart\` |
`;

const ITEMS = [
  "BoardCard",
  "BoardColumn",
  "Column",
  "GridListItem",
  "ListBoxItem",
  "MenuItem",
  "Row",
  "Tab",
  "TabPanel",
  "Step",
  "Tag",
  "ToggleButton",
  "TreeItem",
];

export const isListed = (p, name) =>
  (p.name === "id" && ITEMS.includes(name)) || p.isOwn
    ? !["children", "className", "style", "ref"].includes(p.name) ||
      (p.description && p.name === "children")
    : !p.isHtml && !NOISE.test(p.name);

const TITLES = {
  "@longplay/cartridge": "Components",
  "@longplay/cartridge/charts": "Charts",
  "@longplay/cartridge/editor": "Editor",
  "@longplay/cartridge/canvas": "Canvas",
  "@longplay/cartridge/screen": "Screen",
};

export function buildGuide(components) {
  const index = ([from, title]) =>
    `## ${title}\n\nImport from \`${from}\`.\n\n${components
      .filter((c) => c.from === from)
      .map(
        (c) =>
          `- \`${c.name}\`: ${c.description.replace(/\s+/g, " ").split(/(?<=\.)\s/)[0]}`,
      )
      .join("\n")}\n`;
  const section = (from, title) => {
    const list = components.filter((c) => c.from === from);
    const parts = list
      .filter((c) => c.isComponent || c.example)
      .map((c) => {
        const listed = c.props.filter((p) => isListed(p, c.name));
        const own = listed
          .filter((p) => p.isOwn || p.isRequired)
          .map(
            (p) =>
              `- \`${p.name}${p.isRequired ? "" : "?"}\`: \`${p.type.replace(/\s+/g, " ")}\`${p.default ? `, default \`${p.default}\`` : ""}${p.description ? ` — ${p.description.replace(/\s+/g, " ")}` : ""}`,
          );
        const rest = listed
          .filter((p) => !p.isOwn && !p.isRequired)
          .map(
            (p) =>
              `\`${p.name}${p.type.length < 90 && p.type !== "boolean" ? `: ${p.type}` : ""}\``,
          );
        return [
          `### ${c.name}`,
          c.description,
          own.join("\n"),
          rest.length ? `Also: ${rest.join(", ")}` : "",
          `\`\`\`tsx\n${[c.example, ...c.moreExamples].join("\n\n")}\n\`\`\``,
        ]
          .filter(Boolean)
          .join("\n\n");
      });
    const helpers = list
      .filter((c) => !c.isComponent && !c.example)
      .map((c) => `- \`${c.name}\`: ${c.description.replace(/\s+/g, " ")}`);
    const shapes = readShapes()
      .filter((t) => t.from === from)
      .map((t) => t.text);
    if (shapes.length) parts.push(...shapes);
    return `## ${title}\n\nImport from \`${from}\`.\n\n${parts.join("\n\n")}\n\n${helpers.length ? `### Helpers\n\n${helpers.join("\n")}\n` : ""}`;
  };
  const json = components.map(({ isComponent, props, ...c }) => ({
    ...c,
    props: props.filter((p) => isListed(p, c.name)).map(({ isOwn, isHtml, ...p }) => p),
  }));
  const html = [
    ...new Set(
      components.flatMap((c) => c.props.filter((p) => p.isHtml).map((p) => p.name)),
    ),
  ].sort();
  const accepted = {
    html,
    exports: exportedNames(),
    takesHtml: components
      .filter((c) => c.props.some((p) => p.isHtml && p.name === "tabIndex"))
      .map((c) => c.name),
    tokens,
    components: Object.fromEntries(
      components
        .filter((c) => c.isComponent)
        .map((c) => [
          c.name,
          c.props.filter((p) => !p.isHtml || p.isOwn).map((p) => p.name),
        ]),
    ),
  };
  return {
    "props.json": `${JSON.stringify(accepted)}\n`,
    "llms.txt": `${RULES}\n${Object.entries(TITLES).map(index).join("\n")}`,
    "llms-full.txt": `${RULES}\n${Object.entries(TITLES)
      .map(([from, title]) => section(from, title))
      .join("\n")}`,
    "components.json": `${JSON.stringify(json, null, 2)}\n`,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, content] of Object.entries(buildGuide(readComponents())))
    writeFileSync(path.join(root, name), content);
}

export const readGuide = (name) => readFileSync(path.join(root, name), "utf8");
