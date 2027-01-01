import {
  accepts,
  closest,
  fromElsewhere,
  fromOf,
  exportedNames,
  isExported,
  isComponent,
  isToken,
  names,
  nearToken,
  propsOf,
} from "./library.mjs";
import { checkTree } from "./tree.mjs";
import { readTags } from "./parse.mjs";

const INSTEAD = {
  button: "Button",
  input: "TextField, NumberField, Checkbox or SearchField",
  select: "Select",
  textarea: "TextArea",
  dialog: "Dialog",
  table: "Table",
  a: "Link",
  hr: "Separator",
  progress: "ProgressBar",
  meter: "Meter",
  dl: "DescriptionList",
  div: "Stack, Grid, Card or Section",
  section: "Section",
  main: "Page",
  p: "Text",
  span: "Text isInline",
  h1: "Page title",
  h2: "Section title",
  h3: "Card title",
  h4: "Text isStrong",
  label: "the field's own label",
  header: "Page title, or Card title",
  details: "Disclosure",
  li: "GridListItem",
  ul: "GridList, or Stack isDivided",
  ol: "GridList, or Stack isDivided",
  style: "a component, or --ct- tokens in one stylesheet",
};
const RENAMED = {
  to: "href",
  label: "aria-label",
  max: "maxValue",
  min: "minValue",
  background: "color",
  selectedKeys: "value",
  selectedKey: "value",
  defaultSelectedKeys: "defaultValue",
  defaultSelectedKey: "defaultValue",
  onSelectionChange: "onChange",
  multiple: "selectionMode",
  isMultiple: "selectionMode",
  page: "value",
  onPageChange: "onChange",
  search: "inputValue",
  onSearchChange: "onInputChange",
  onSearch: "onInputChange",
  onAdd: "onCreate",
  onUndo: "onAction",
  hasMore: "onLoadMore",
  onEndReached: "onLoadMore",
  virtualized: "isVirtualized",
  virtualize: "isVirtualized",
  detail: "formatDetail",
  values: "data",
  saveLabel: "submitLabel",
  onSave: "onSubmit",
  onClick: "onPress",
  disabled: "isDisabled",
  loading: "isPending",
  isLoading: "isPending",
  required: "isRequired",
  readOnly: "isReadOnly",
  checked: "isSelected",
  open: "isOpen",
  helperText: "description",
  hint: "description",
  error: "errorMessage",
  side: "placement",
  position: "placement",
  color: "tone",
  direction: "orientation",
  spacing: "gap",
  intent: "tone",
  subtitle: "description",
  onOpen: "onOpenChange",
  onClose: "onOpenChange",
  onValueChange: "onChange",
  defaultChecked: "defaultSelected",
  isTwentyFourHour: "hourCycle",
  "aria-current": "isCurrent",
};

const WORDS_INSIDE = [
  "Badge",
  "Button",
  "Checkbox",
  "Link",
  "ListBoxItem",
  "MenuItem",
  "Radio",
  "Switch",
  "Tab",
  "Tag",
  "ToggleButton",
];

const FIELDS = [
  "TextField",
  "TextArea",
  "NumberField",
  "SearchField",
  "Select",
  "ComboBox",
  "TimeField",
  "DatePicker",
  "DateRangePicker",
  "OneTimeCodeField",
  "RadioGroup",
  "CheckboxGroup",
  "TagGroup",
  "Meter",
  "ProgressBar",
  "Slider",
  "ImageField",
  "ColorSwatchPicker",
];
const LISTS = ["GridList", "ListBox", "Table", "TabList", "Tree", "ToggleGroup"];

const SAFE = new Set([
  "disabled",
  "loading",
  "isLoading",
  "required",
  "readOnly",
  "checked",
  "defaultChecked",
  "open",
  "helperText",
  "hint",
  "subtitle",
  "onValueChange",
  "virtualized",
  "virtualize",
  "isMultiple",
  "direction",
  "spacing",
  "intent",
]);
const NEEDS_WORDS = ["direction", "spacing", "intent"];
const IGNORES_EVENT = /^\{\s*(async\s*)?\(\s*\)\s*=>/;
const SAME_VALUE = {
  variant: {
    primary: "solid",
    contained: "solid",
    filled: "solid",
    default: "solid",
    secondary: "outline",
    outlined: "outline",
    text: "ghost",
    subtle: "ghost",
  },
  size: {
    xs: "sm",
    small: "sm",
    medium: "md",
    default: "md",
    large: "lg",
    xl: "lg",
  },
  tone: {
    error: "danger",
    destructive: "danger",
    critical: "danger",
    default: "neutral",
    warn: "warning",
    positive: "success",
  },
  orientation: { row: "horizontal", column: "vertical" },
};
const OTHER_LIBRARIES =
  /^(@radix-ui\/|radix-ui$|@mui\/|@mantine\/|@chakra-ui\/|@headlessui\/|@heroui\/|@nextui-org\/|@base-ui|@ark-ui\/|antd$|react-bootstrap|styled-components$|@emotion\/|@\/components\/ui\/|vaul$|cmdk$|sonner$|recharts$)/;
const ICONS = /^(lucide-react|react-icons|@tabler\/icons|@heroicons\/|@phosphor-icons)/;
const PACKAGE = "@longplay/cartridge";

const blank = (text) => text.replace(/[^\n]/g, " ");
const lineOf = (code, at) => code.slice(0, at).split("\n").length;

function readImports(code) {
  const imports = [];
  const live = code.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, blank);
  for (const match of live.matchAll(
    /^\s*import\s+(type\s+)?([^"';]*?)\s+from\s+["']([^"']+)["']/gm,
  )) {
    const [whole, isType, list, from] = match;
    const at = match.index + whole.search(/\S/);
    for (const part of list.replace(/[{}]/g, ",").split(",")) {
      const text = part.trim();
      const [name, local = name] = text.replace(/^type\s+/, "").split(/\s+as\s+/);
      if (name)
        imports.push({ name, local, from, at, isType: !!isType || /^type\s/.test(text) });
    }
  }
  return imports;
}

/**
 * Everything wrong with one file. Each problem has the `rule` it breaks, and a `fix` when putting
 * it right can't change what the code does.
 */
export function checkCode(code) {
  const problems = [];
  const report = (at, rule, message, more) =>
    problems.push({ at, line: lineOf(code, at), rule, level: "error", message, ...more });
  const imports = readImports(code);
  const ours = new Map(
    imports
      .filter(({ from }) => from === PACKAGE || from.startsWith(`${PACKAGE}/`))
      .map(({ local, name }) => [local, name]),
  );
  const tags = readTags(code);
  const hasImports = /^\s*import\s/m.test(code);
  const nameOf = (local) => {
    if (!hasImports) return local;
    const [first, member] = local.split(".");
    return member && ours.get(first) === "*" ? member : ours.get(local);
  };
  const isUsed = (local) => tags.some((tag) => tag.local === local);

  for (const { name, local, from, at, isType } of imports) {
    if (isType) continue;
    if (OTHER_LIBRARIES.test(from)) {
      if (
        !imports.some(
          (other) =>
            other.at === at && other.local !== local && problems.some((p) => p.at === at),
        )
      )
        report(
          at,
          "other-library",
          `Leave out ${from}. Find what you need in Cartridge.`,
        );
    } else if (from === "react-aria-components" && isComponent(name) && isUsed(local))
      report(at, "other-library", `Import ${name} from ${fromOf(name)}, not ${from}.`);
    else if (from === "react-aria-components" && fromElsewhere(name) && isUsed(local))
      report(at, "other-library", `Use ${fromElsewhere(name)} instead of ${name}.`);
    else if (ours.has(local) && isComponent(name) && from !== fromOf(name))
      report(at, "wrong-import", `Import ${name} from ${fromOf(name)}, not ${from}.`);
  }
  const types = new Set(imports.filter((i) => i.isType).map(({ local }) => local));
  for (const [local, name] of ours) {
    if (types.has(local)) continue;
    const isTag = /^[A-Z]/.test(name) && !isComponent(name) && isUsed(local);
    if (isTag || (name !== "*" && name !== "default" && !isExported(name))) {
      const near =
        (name === "toast" ? "toastQueue" : fromElsewhere(name)) ??
        closest(name, exportedNames);
      report(
        code.search(new RegExp(`\\b${name}\\b`)),
        "unknown-component",
        `Cartridge has no ${name}.${near ? ` Did you mean ${near}?` : ""}`,
      );
    }
  }
  for (const tag of tags) {
    const { local } = tag;
    if (/^[a-z]/.test(local)) {
      const isHidden = tag.props.some(
        (p) => p.name === "type" && ["hidden", "file"].includes(p.value),
      );
      if (Object.hasOwn(INSTEAD, local) && !isHidden)
        report(tag.at, "plain-html", `Use ${INSTEAD[local]} instead of <${local}>.`);
      if (local === "img" && !tag.hasSpread && !tag.props.some((p) => p.name === "alt"))
        report(
          tag.at,
          "needs-name",
          'An img needs alt: what it shows, or alt="" when it only decorates.',
        );
    }
    for (const prop of tag.props)
      if (prop.name === "className" || prop.name === "style")
        report(
          prop.at,
          "no-styling",
          `Leave out ${prop.name}. Use the component's own props, and Stack, Grid or Text for layout.`,
        );
    const name = nameOf(local);
    if (name && local.includes(".") && !isComponent(name))
      report(tag.at, "unknown-component", `Cartridge has no ${name}.`);
    if (!name || !isComponent(name)) continue;
    tag.name = name;
    checkProps(tag, name, { report, code });
  }
  for (const { 1: token, index } of code.matchAll(/var\((--ct-[\w-]+)/g))
    if (hasImports && ours.size && !isToken(token))
      report(index, "unknown-token", noToken(token));
  const icons = new Set(
    imports.filter(({ from }) => ICONS.test(from)).map(({ local }) => local),
  );
  checkTree(tags, { icons, report, code, isFile: hasImports });
  return problems.sort((a, b) => a.at - b.at);
}

const chartColor = (name) =>
  `${name} color takes a chart colour, such as var(--ct-chart-3). Others can't be read in every theme.`;

function noToken(token) {
  const near = nearToken(token);
  return `There is no token ${token}.${near ? ` Did you mean ${near}?` : ""}`;
}

function checkProps(tag, name, { report, code }) {
  const known = propsOf(name);
  for (const prop of tag.props) {
    const about = known.find((p) => p.name === prop.name);
    if (!about && !accepts(name, prop.name)) {
      if (prop.name === "label" && WORDS_INSIDE.includes(name)) {
        report(prop.at, "unknown-prop", `${name} has no label. Put the words inside it.`);
        continue;
      }
      const renamed = RENAMED[prop.name];
      const isRenamed = renamed && accepts(name, renamed);
      const near = isRenamed
        ? renamed
        : closest(
            prop.name,
            known.map((p) => p.name),
          );
      const isTaken = tag.props.some((p) => p.name === renamed);
      const isPlain = !NEEDS_WORDS.includes(prop.name) || prop.value !== undefined;
      const isSafe = isRenamed && SAFE.has(prop.name) && !isTaken && isPlain;
      report(
        prop.at,
        "unknown-prop",
        `${name} has no ${prop.name}.${near ? ` Use ${near}.` : ""}`,
        isSafe && {
          fix: { at: prop.at, end: prop.at + prop.name.length, text: renamed },
        },
      );
      continue;
    }
    if (prop.name === "onClick" && accepts(name, "onPress"))
      report(
        prop.at,
        "unknown-prop",
        `Use onPress on ${name}, not onClick.`,
        !tag.props.some((p) => p.name === "onPress") &&
          IGNORES_EVENT.test(code.slice(prop.valueAt, prop.end)) && {
            fix: { at: prop.at, end: prop.at + "onClick".length, text: "onPress" },
          },
      );
    const allowed =
      about && /^("[^"]*"( \| )?)+$/.test(about.type)
        ? [...about.type.matchAll(/"([^"]*)"/g)].map((m) => m[1])
        : null;
    const wrong = allowed && prop.values.find((value) => !allowed.includes(value));
    if (wrong !== undefined && wrong !== null) {
      const same = [SAME_VALUE[prop.name]?.[wrong], wrong.replace("-", " ")].find(
        (value) => allowed.includes(value),
      );
      report(
        prop.at,
        "wrong-value",
        `${name} ${prop.name} can't be "${wrong}". Use ${allowed.join(", ")}.`,
        same !== undefined &&
          prop.value !== undefined && {
            fix: { at: prop.valueAt, end: prop.end, text: `"${same}"` },
          },
      );
    }
    if (
      prop.name === "color" &&
      prop.values.some((value) => /^(#|rgb|hsl|oklch)/i.test(value))
    )
      report(prop.at, "no-styling", chartColor(name));
  }
  for (const { name: prop, valueAt, end } of tag.props) {
    if (!["series", "data", "line"].includes(prop) || valueAt === undefined) continue;
    const own = /\bcolor:\s*["'`](?:#|rgb|hsl|oklch)/i.exec(code.slice(valueAt, end));
    if (own && fromOf(name)?.endsWith("/charts"))
      report(valueAt + own.index, "no-styling", chartColor(name));
  }
  if (tag.hasSpread) return;
  const missing = known
    .filter(
      (p) =>
        p.isRequired &&
        p.name !== "children" &&
        !tag.props.some((q) => q.name === p.name),
    )
    .map((p) => p.name);
  if (missing.length)
    report(tag.at, "missing-prop", `${name} needs ${missing.join(", ")}.`);
  if (
    FIELDS.includes(name) &&
    !tag.props.some((p) => p.name === "label" || /^aria-label/.test(p.name))
  )
    report(
      tag.at,
      "needs-name",
      `${name} needs a label, or an aria-label if it can't show one.`,
    );
  if (
    LISTS.includes(name) &&
    !["FieldRow", "FieldRows"].includes(tag.parent?.name) &&
    !tag.props.some((p) => p.name === "label" || /^aria-label/.test(p.name))
  )
    report(tag.at, "needs-name", `${name} needs an aria-label that says what is in it.`);
  const iconOnly = tag.props.find((p) => p.name === "isIconOnly");
  if (
    iconOnly &&
    (iconOnly.valueAt === undefined ||
      /^\{\s*true\s*\}$/.test(code.slice(iconOnly.valueAt, iconOnly.end))) &&
    !tag.props.some((p) => /^aria-label/.test(p.name))
  )
    report(tag.at, "needs-name", `${name} with only an icon needs aria-label.`);
}

/** The code with every safe fix in it, and how many that were. */
export function fixCode(code) {
  let fixed = code;
  let count = 0;
  for (let round = 0; round < 5; round++) {
    const fixes = checkCode(fixed).flatMap((p) => (p.fix ? [p.fix] : []));
    if (!fixes.length) break;
    let start = fixed.length;
    for (const fix of fixes.toReversed()) {
      if (fix.end > start) continue;
      fixed = fixed.slice(0, fix.at) + fix.text + fixed.slice(fix.end);
      start = fix.at;
      count++;
    }
  }
  return { code: fixed, count };
}

export function checkStyles(css) {
  const code = css
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/"[^"\n]*"|'[^'\n]*'|url\([^)]*\)/g, (text) =>
      text.includes("@longplay/cartridge") ? text : blank(text),
    )
    .replace(/@font-face\s*\{[^}]*\}/g, blank);
  const problems = [];
  const report = (at, message) =>
    problems.push({
      at,
      line: lineOf(code, at),
      rule: "no-styling",
      level: "error",
      message,
    });

  for (const { 0: rule, index } of code.matchAll(/@import\b[^;]*|@(?:tailwind|apply)\b/g))
    if (!rule.includes("@longplay/cartridge"))
      report(index, "Leave out other styles. Cartridge brings all it needs.");
  for (const { 0: name, index } of code.matchAll(/\.ct-[\w-]+/g))
    report(index, `Leave ${name} alone, it can change. Set a --ct- token instead.`);
  for (const { 0: token, index } of code.matchAll(/--ct-[\w-]+/g))
    if (!isToken(token)) report(index, noToken(token));
  for (const match of code.matchAll(/(?<=^|[;{}])(\s*)([\w-]+)\s*:[^;{}]*(?=[;}])/g))
    if (!match[2].startsWith("--ct-"))
      report(
        match.index + match[1].length,
        `Leave out ${match[2]}. An app only sets --ct- tokens; anything else belongs in Cartridge.`,
      );
  return problems.sort((a, b) => a.at - b.at);
}
