import { accepts, closest, isComponent, names, propsOf } from "./library.mjs";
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
  ul: "GridList, or Stack isDivided",
  ol: "GridList, or Stack isDivided",
  style: "a component, or --ct- tokens in one stylesheet",
};
const RENAMED = {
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
];

const lineOf = (code, at) => code.slice(0, at).split("\n").length;

const OURS = /^@longplay\/cartridge(\/(charts|editor|canvas))?$/;

function readImports(code) {
  const ours = new Map();
  for (const [, list, from] of code.matchAll(
    /^\s*import\s+(?:type\s+)?([^"';]*?)\s+from\s+["']([^"']+)["']/gm,
  )) {
    if (!OURS.test(from)) continue;
    for (const part of list.replace(/[{}]/g, ",").split(",")) {
      const [name, local = name] = part
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/);
      if (name) ours.set(local, name);
    }
  }
  return ours;
}

export function checkCode(code) {
  const problems = [];
  const report = (at, message) => problems.push({ line: lineOf(code, at), message });
  const ours = readImports(code);

  const tags = readTags(code);
  const nameOf = (local) => {
    if (!hasImports) return local;
    const [first, member] = local.split(".");
    return member && ours.get(first) === "*" ? member : ours.get(local);
  };
  const hasImports = /^\s*import\s/m.test(code);

  for (const [local, name] of ours) {
    if (
      /^[A-Z]/.test(name) &&
      !isComponent(name) &&
      !/Props$|^(ActionTone|Cartridge|Placement|Size|Space|Tone|Variant|ToastOptions)$/.test(
        name,
      ) &&
      tags.some((tag) => tag.local === local)
    ) {
      const near = closest(name, names);
      report(
        code.indexOf(name),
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
        report(tag.at, `Use ${INSTEAD[local]} instead of <${local}>.`);
    }

    for (const prop of tag.props)
      if (prop.name === "className" || prop.name === "style")
        report(
          prop.at,
          `Leave out ${prop.name}. Use the component's own props, and Stack, Grid or Text for layout.`,
        );

    const name = nameOf(local);
    if (name && local.includes(".") && !isComponent(name))
      report(tag.at, `Cartridge has no ${name}.`);
    if (!name || !isComponent(name)) continue;
    const known = propsOf(name);

    for (const prop of tag.props) {
      const about = known.find((p) => p.name === prop.name);
      if (!about && !accepts(name, prop.name)) {
        if (prop.name === "label" && WORDS_INSIDE.includes(name)) {
          report(prop.at, `${name} has no label. Put the words inside it.`);
          continue;
        }
        const renamed = RENAMED[prop.name];
        const near =
          renamed && accepts(name, renamed)
            ? renamed
            : closest(
                prop.name,
                known.map((p) => p.name),
              );
        report(prop.at, `${name} has no ${prop.name}.${near ? ` Use ${near}.` : ""}`);
        continue;
      }
      if (prop.name === "onClick" && accepts(name, "onPress"))
        report(prop.at, `Use onPress on ${name}, not onClick.`);
      const allowed =
        about && /^("[^"]*"( \| )?)+$/.test(about.type)
          ? [...about.type.matchAll(/"([^"]*)"/g)].map((m) => m[1])
          : null;
      const wrong = allowed && prop.values.find((value) => !allowed.includes(value));
      if (wrong !== undefined && wrong !== null)
        report(
          prop.at,
          `${name} ${prop.name} can't be "${wrong}". Use ${allowed.join(", ")}.`,
        );
    }

    if (tag.hasSpread) continue;

    const missing = known
      .filter(
        (p) =>
          p.isRequired &&
          p.name !== "children" &&
          !tag.props.some((q) => q.name === p.name),
      )
      .map((p) => p.name);
    if (missing.length) report(tag.at, `${name} needs ${missing.join(", ")}.`);
    if (
      FIELDS.includes(name) &&
      !tag.props.some((p) => p.name === "label" || /^aria-label/.test(p.name))
    )
      report(tag.at, `${name} needs a label, or an aria-label if it can't show one.`);
    if (
      tag.props.some((p) => p.name === "isIconOnly") &&
      !tag.props.some((p) => /^aria-label/.test(p.name))
    ) {
      report(tag.at, `${name} with only an icon needs aria-label.`);
    }
  }
  return problems.sort((a, b) => a.line - b.line);
}

const blank = (text) => text.replace(/[^\n]/g, " ");

export function checkStyles(css) {
  const code = css
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/"[^"\n]*"|'[^'\n]*'|url\([^)]*\)/g, (text) =>
      text.includes("@longplay/cartridge") ? text : blank(text),
    )
    .replace(/@font-face\s*\{[^}]*\}/g, blank);
  const problems = [];
  const report = (at, message) => problems.push({ line: lineOf(code, at), message });

  for (const { 0: rule, index } of code.matchAll(/@import\b[^;]*|@(?:tailwind|apply)\b/g))
    if (!rule.includes("@longplay/cartridge"))
      report(index, "Leave out other styles. Cartridge brings all it needs.");
  for (const { 0: name, index } of code.matchAll(/\.ct-[\w-]+/g))
    report(index, `Leave ${name} alone, it can change. Set a --ct- token instead.`);
  for (const match of code.matchAll(/(?<=^|[;{}])(\s*)([\w-]+)\s*:[^;{}]*(?=[;}])/g))
    if (!match[2].startsWith("--ct-"))
      report(
        match.index + match[1].length,
        `Leave out ${match[2]}. An app only sets --ct- tokens; anything else belongs in Cartridge.`,
      );
  return problems.sort((a, b) => a.line - b.line);
}
