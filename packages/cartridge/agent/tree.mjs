import { accepts } from "./library.mjs";

export const PLACES = {
  Tab: ["TabList"],
  TabList: ["Tabs"],
  TabPanel: ["Tabs"],
  Radio: ["RadioGroup"],
  TableHeader: ["Table"],
  TableBody: ["Table"],
  TableFooter: ["Table"],
  Step: ["Steps"],
  Column: ["TableHeader"],
  Row: ["TableBody", "TableFooter", "Row"],
  Cell: ["Row"],
  MenuItem: [
    "Menu",
    "MenuDrawer",
    "MenuSection",
    "ContextMenu",
    "MenubarMenu",
    "CommandMenu",
    "SubmenuTrigger",
  ],
  MenuSection: ["Menu", "MenuDrawer", "ContextMenu", "MenubarMenu", "CommandMenu"],
  MenubarMenu: ["Menubar"],
  ListBoxItem: ["ListBox", "ListBoxSection", "Select", "ComboBox"],
  ListBoxSection: ["ListBox", "Select", "ComboBox"],
  GridListItem: ["GridList", "GridListSection"],
  GridListSection: ["GridList"],
  GridListCell: ["GridListItem"],
  TreeItem: ["Tree", "TreeItem"],
  BoardColumn: ["Board"],
  BoardCard: ["BoardColumn"],
  BreadcrumbItem: ["Breadcrumbs"],
  ReaderBlock: ["Reader"],
  ReaderPart: ["ReaderBlock"],
  InputAddon: ["InputGroup"],
  FieldRow: ["FieldRows"],
};
const COLLECTED = new Set([
  "Tab",
  "TableHeader",
  "TableBody",
  "Column",
  "Row",
  "MenuItem",
  "MenuSection",
  "ListBoxItem",
  "ListBoxSection",
  "GridListItem",
  "GridListSection",
  "TreeItem",
  "BreadcrumbItem",
]);
const WHOLE = new Set(["Page", "AppShell", "Dialog", "FormDialog", "Popover"]);
const PRESSED = ["Button", "ToggleButton", "Link"];
const PRESSABLE = [...PRESSED, "FileButton", "Switch", "Checkbox", "Radio"];
const COVERS = ["Dialog", "FormDialog"];
const OPENS = {
  DialogTrigger: ["Dialog", "FormDialog", "AlertDialog", "Popover"],
  MenuTrigger: ["Menu", "MenuDrawer", "Popover"],
  TooltipTrigger: ["Tooltip"],
};
const ONCE = {
  Tab: "id",
  TabPanel: "id",
  Radio: "value",
  MenuItem: "id",
  ListBoxItem: "id",
};
const HELD = [
  ["value", "defaultValue", "onChange"],
  ["isSelected", "defaultSelected", "onChange"],
  ["selectedKeys", "defaultSelectedKeys", "onSelectionChange"],
  ["isOpen", "defaultOpen", "onOpenChange"],
  ["isExpanded", "defaultExpanded", "onExpandedChange"],
];

const propOf = (tag, name) => tag.props.find((p) => p.name === name);
const has = (tag, ...names) => names.some((name) => propOf(tag, name));
function* around(tag) {
  for (let t = tag; t.parent; t = t.parent) yield { tag: t.parent, prop: t.parentProp };
}

/** Whether a condition stands between two tags, so only one of them may be there. */
const isChoice = (code, first, second) =>
  /[?:]|&&/.test(code.slice(first.at, second.at).replace(/"[^"]*"|=>|\?\./g, ""));

/** What only shows from how tags sit in each other, and how their state is held. */
const PICKED_FROM = {
  ListBoxItem: ["Select", "ComboBox"],
  ToggleButton: ["ToggleGroup"],
};
const ROWS = {
  Row: ["Table"],
  GridListItem: ["GridList"],
  ListBoxItem: ["ListBox"],
  TreeItem: ["Tree"],
  Tag: ["TagGroup"],
};
const PICKS = [
  "selectionMode",
  "onAction",
  "onRowAction",
  "onRemove",
  "onSelectionChange",
];

/** What goes wrong when an item has no `id`: React Aria makes one up, and that is what gets saved. */
function missingId(tag) {
  const { name } = tag;
  if (has(tag, "id")) return;
  if (name === "Column" && has(tag, "allowsSorting"))
    return "Column with allowsSorting needs an id: it is what you sort by.";
  for (const { tag: outer } of around(tag)) {
    if (has(outer, "items", "defaultItems") || outer.hasSpread) return;
    if (PICKED_FROM[name]?.includes(outer.name))
      return `${name} needs an id: it is the value of the ${outer.name}.`;
    if (ROWS[name]?.includes(outer.name) && has(tag, "key") && has(outer, ...PICKS))
      return `${name} needs an id as well as a key: the ${outer.name} gives you the id of what was picked.`;
  }
}

export function checkTree(tags, { icons, report, code, isFile }) {
  const childrenOf = (tag, prop) =>
    tags.filter((t) => t.parent === tag && t.parentProp === prop);
  const isLost = (tag) => {
    if (COLLECTED.has(tag.name)) {
      const { parent, parentProp } = tag;
      return (
        Boolean(parent) &&
        parentProp === undefined &&
        !PLACES[tag.name].includes(parent.name) &&
        (Boolean(parent.name) || /^[a-z]/.test(parent.local))
      );
    }
    let isWhole = false;
    for (const { tag: outer } of around(tag)) {
      if (PLACES[tag.name].includes(outer.name)) return false;
      if (!outer.name && /^[A-Z]/.test(outer.local)) return false;
      if (WHOLE.has(outer.name)) isWhole = true;
    }
    return isWhole;
  };

  for (const tag of tags) {
    const { name } = tag;
    if (!name) continue;

    if (Object.hasOwn(PLACES, name) && isLost(tag))
      report(tag.at, "wrong-place", `${name} goes inside ${PLACES[name].join(" or ")}.`);

    if (PRESSABLE.includes(name))
      for (const { tag: outer, prop } of around(tag)) {
        if (prop !== undefined || (!outer.name && /^[A-Z]/.test(outer.local))) break;
        if (!PRESSED.includes(outer.name)) continue;
        report(
          tag.at,
          "wrong-place",
          `${name} can't go inside ${outer.name}: only one of them can be pressed. Put them side by side.`,
        );
        break;
      }

    if (COVERS.includes(name))
      for (const { tag: outer, prop } of around(tag)) {
        if (!outer.name && /^[A-Z]/.test(outer.local)) break;
        if (!COVERS.includes(outer.name) || prop !== undefined) continue;
        report(
          tag.at,
          "stacked-dialog",
          `Don't open ${name} on top of ${outer.name}. Show the next step in the same one with onBack, or close it first.`,
        );
        break;
      }

    if (tag.hasSpread) continue;

    const nameless = missingId(tag);
    if (nameless) report(tag.at, "needs-id", nameless);

    for (const [value, start, change] of HELD) {
      if (!has(tag, value) || !accepts(name, start)) continue;
      if (has(tag, start))
        report(
          propOf(tag, start).at,
          "held-state",
          `${name} takes ${value} or ${start}, not both. Use ${value} when you hold it yourself.`,
        );
      else if (
        accepts(name, change) &&
        !has(tag, change, "onPress", "onAction", "isReadOnly", "isDisabled")
      )
        report(
          propOf(tag, value).at,
          "held-state",
          `${name} with ${value} needs ${change}, or it never changes. Use ${start} if nothing else needs to know.`,
        );
    }

    if (name === "Button" || name === "Link") {
      const outer = tag.parent;
      const isOpening =
        outer &&
        (!outer.name ? /^[A-Z]/.test(outer.local) : /Trigger$|Picker$/.test(outer.name));
      const does = [
        "onPress",
        "onClick",
        "href",
        "type",
        "slot",
        "isDisabled",
        "form",
        "onPressStart",
      ];
      if (isFile && outer && !isOpening && !has(tag, ...does))
        report(
          tag.at,
          "does-nothing",
          name === "Link"
            ? "Link goes nowhere. Give it href."
            : 'Button does nothing. Give it onPress, href or type="submit", or put it in the trigger of what it opens.',
          { level: "advice" },
        );
    }

    const inside = childrenOf(tag, undefined);
    const onlyIcon =
      PRESSED.includes(name) &&
      !tag.hasWords &&
      inside.length > 0 &&
      inside.every((t) => icons.has(t.local));
    if (
      onlyIcon &&
      !tag.props.some((p) => /^aria-label/.test(p.name)) &&
      !has(tag, "isIconOnly")
    )
      report(
        tag.at,
        "needs-name",
        `${name} with only an icon needs aria-label and isIconOnly.`,
      );

    if (Object.hasOwn(OPENS, name) && !tag.hasCode) {
      const isKnown = inside.every((t) => t.name);
      if (isKnown && !inside.some((t) => OPENS[name].includes(t.name)))
        report(
          tag.at,
          "wrong-place",
          `${name} needs what it opens beside the button: ${OPENS[name].join(", ")}.`,
        );
    }

    if (name === "Table") checkTable(tag, childrenOf, report);
    if (name === "Tabs") checkTabs(tag, tags, report);
    checkOnce(inside, { report, code });
    checkMainAction(tag, childrenOf, { report, code });
  }
}

function checkTable(tag, childrenOf, report) {
  const header = childrenOf(tag, undefined).find((t) => t.name === "TableHeader");
  if (!header || header.hasCode || header.hasSpread || header.props.length) return;
  const columns = childrenOf(header, undefined);
  if (!columns.length || columns.some((c) => c.name !== "Column" || c.hasSpread)) return;
  if (!columns.some((c) => propOf(c, "isRowHeader")))
    report(
      header.at,
      "needs-name",
      "Table needs isRowHeader on the Column that names each row, for screen readers.",
    );
}

function checkTabs(tag, tags, report) {
  const mine = (name) =>
    tags.filter((t) => {
      if (t.name !== name) return false;
      for (const { tag: outer } of around(t))
        if (outer.name === "Tabs") return outer === tag;
      return false;
    });
  const isUnsure = tags.some(
    (t) =>
      (t === tag || [...around(t)].some(({ tag: outer }) => outer === tag)) &&
      ((["Tabs", "TabList"].includes(t.name) && t.hasCode) ||
        (!t.name && /^[A-Z]/.test(t.local) && t.parent === tag)),
  );
  if (isUnsure) return;
  const [tabs, panels] = [mine("Tab"), mine("TabPanel")];
  const ids = (list) => list.map((t) => propOf(t, "id")?.value);
  const [tabIds, panelIds] = [ids(tabs), ids(panels)];
  if (!tabs.length || !panels.length || [...tabIds, ...panelIds].includes(undefined))
    return;
  for (const panel of panels)
    if (!tabIds.includes(propOf(panel, "id").value))
      report(
        panel.at,
        "wrong-place",
        `No Tab has the id "${propOf(panel, "id").value}".`,
      );
  for (const tab of tabs)
    if (!panelIds.includes(propOf(tab, "id").value))
      report(
        tab.at,
        "wrong-place",
        `No TabPanel has the id "${propOf(tab, "id").value}".`,
      );
}

function checkOnce(siblings, { report, code }) {
  const seen = new Map();
  for (const tag of siblings) {
    const prop = ONCE[tag.name];
    const value = prop && propOf(tag, prop)?.value;
    if (value === undefined) continue;
    const key = `${tag.name} ${value}`;
    if (seen.has(key) && !isChoice(code, seen.get(key), tag))
      report(
        tag.at,
        "same-id",
        `Two ${tag.name}s have the ${prop} "${value}". Each needs its own.`,
      );
    seen.set(key, tag);
  }
}

function checkMainAction(tag, childrenOf, { report, code }) {
  const inActions = (t) =>
    t.name === "Stack" ? childrenOf(t, undefined).flatMap(inActions) : [t];
  const solid = childrenOf(tag, "actions")
    .flatMap(inActions)
    .filter((t) => t.name === "Button" && !t.hasSpread)
    .filter((t) => !propOf(t, "variant") || propOf(t, "variant").value === "solid");
  const [first, second] = solid;
  if (!second || isChoice(code, first, second)) return;
  report(
    second.at,
    "one-main-action",
    `${tag.name} has two solid buttons in its actions. Keep the main one solid and make the others variant="outline".`,
    { level: "advice" },
  );
}
