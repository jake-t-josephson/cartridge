import { accepts, closest, isComponent, names, propsOf } from "./library.mjs";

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
};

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

const choicesIn = (code) =>
  /[({`]|=>/.test(code)
    ? []
    : [...code.matchAll(/(?:\?\??|:|\|\|)\s*(?:"([^"]*)"|'([^']*)')/g)].map(
        (m) => m[1] ?? m[2],
      );

const lineOf = (code, at) => code.slice(0, at).split("\n").length;

function skipBalanced(code, at) {
  let depth = 0;
  for (let i = at; i < code.length; i++) {
    const ch = code[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      for (i++; i < code.length && code[i] !== ch; i++) if (code[i] === "\\") i++;
    } else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return i + 1;
  }
  return code.length;
}

function readTag(code, at) {
  const props = [];
  let hasSpread = false;
  let i = at;
  while (i < code.length) {
    if (/\s/.test(code[i])) {
      i++;
      continue;
    }
    if (code[i] === ">" || code.startsWith("/>", i))
      return { props, hasSpread, isClosed: code[i] === "/", end: i };
    if (code[i] === "{") {
      hasSpread ||= code
        .slice(i + 1)
        .trimStart()
        .startsWith("...");
      i = skipBalanced(code, i);
      continue;
    }
    const name = /^[\w-]+/.exec(code.slice(i))?.[0];
    if (!name) return null;
    const start = i;
    i += name.length;
    let value;
    let choices = [];
    if (code[i] === "=") {
      i++;
      if (code[i] === "{") {
        const end = skipBalanced(code, i);
        const inside = code.slice(i + 1, end - 1).trim();
        value = /^"[^"]*"$|^'[^']*'$/.test(inside) ? inside.slice(1, -1) : undefined;
        if (value === undefined) choices = choicesIn(inside);
        i = end;
      } else {
        const end = code.indexOf(code[i], i + 1);
        if (end < 0) return null;
        value = code.slice(i + 1, end);
        i = end + 1;
      }
    }
    props.push({ name, values: value === undefined ? choices : [value], value, start });
  }
  return null;
}

function readImports(code) {
  const ours = new Map();
  for (const [, list, from] of code.matchAll(
    /import\s+(?:type\s+)?([\s\S]*?)\s+from\s+["']([^"']+)["']/g,
  )) {
    for (const part of list.replace(/[{}]/g, ",").split(",")) {
      const [name, local = name] = part
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/);
      if (!name) continue;
      if (/^@longplay\/cartridge(\/(charts|editor|canvas))?$/.test(from))
        ours.set(local, name);
    }
  }
  return ours;
}

export function checkCode(code) {
  const problems = [];
  const report = (at, message) => problems.push({ line: lineOf(code, at), message });
  const ours = readImports(code);

  const hasImports = /^\s*import\s/m.test(code);

  for (const [local, name] of ours) {
    if (
      /^[A-Z]/.test(name) &&
      !isComponent(name) &&
      !/Props$|^(ActionTone|Cartridge|Placement|Size|Space|Tone|Variant|ToastOptions)$/.test(
        name,
      ) &&
      new RegExp(`(?<![\\w.])<${local}[\\s/>]`).test(code)
    ) {
      const near = closest(name, names);
      report(
        code.indexOf(name),
        `Cartridge has no ${name}.${near ? ` Did you mean ${near}?` : ""}`,
      );
    }
  }

  for (const match of code.matchAll(/(?<![\w$)\]])<([A-Za-z][\w.]*)(?=[\s/>])/g)) {
    const [whole, local] = match;
    const tag = readTag(code, match.index + whole.length);
    if (!tag) continue;

    if (/^[a-z]/.test(local)) {
      const isHidden = tag.props.some(
        (p) => p.name === "type" && ["hidden", "file"].includes(p.value),
      );
      if (Object.hasOwn(INSTEAD, local) && !isHidden)
        report(match.index, `Use ${INSTEAD[local]} instead of <${local}>.`);
    }

    for (const prop of tag.props)
      if (prop.name === "className" || prop.name === "style")
        report(
          prop.start,
          `Leave out ${prop.name}. Use the component's own props, and Stack, Grid or Text for layout.`,
        );

    const name = hasImports ? ours.get(local) : local;
    if (!name || !isComponent(name)) continue;
    const known = propsOf(name);

    for (const prop of tag.props) {
      const about = known.find((p) => p.name === prop.name);
      if (!about && !accepts(name, prop.name)) {
        const renamed = RENAMED[prop.name];
        const near =
          renamed && accepts(name, renamed)
            ? renamed
            : closest(
                prop.name,
                known.map((p) => p.name),
              );
        report(prop.start, `${name} has no ${prop.name}.${near ? ` Use ${near}.` : ""}`);
        continue;
      }
      if (prop.name === "onClick" && accepts(name, "onPress"))
        report(prop.start, `Use onPress on ${name}, not onClick.`);
      const allowed =
        about && /^("[^"]*"( \| )?)+$/.test(about.type)
          ? [...about.type.matchAll(/"([^"]*)"/g)].map((m) => m[1])
          : null;
      const wrong = allowed && prop.values.find((value) => !allowed.includes(value));
      if (wrong !== undefined && wrong !== null)
        report(
          prop.start,
          `${name} ${prop.name} can't be "${wrong}". Use ${allowed.join(", ")}.`,
        );
    }

    if (!tag.hasSpread) {
      const missing = known
        .filter(
          (p) =>
            p.isRequired &&
            p.name !== "children" &&
            !tag.props.some((q) => q.name === p.name),
        )
        .map((p) => p.name);
      if (missing.length) report(match.index, `${name} needs ${missing.join(", ")}.`);
      if (
        FIELDS.includes(name) &&
        !tag.props.some((p) => p.name === "label" || /^aria-label/.test(p.name))
      )
        report(
          match.index,
          `${name} needs a label, or an aria-label if it can't show one.`,
        );
      if (
        tag.props.some((p) => p.name === "isIconOnly") &&
        !tag.props.some((p) => /^aria-label/.test(p.name))
      ) {
        report(match.index, `${name} with only an icon needs aria-label.`);
      }
    }
  }
  return problems.sort((a, b) => a.line - b.line);
}
