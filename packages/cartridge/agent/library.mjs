import { readFileSync } from "node:fs";
import { readExamples, readGuides } from "./examples.mjs";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

export const guide = read("llms-full.txt");
export const components = JSON.parse(read("components.json"));
const accepted = JSON.parse(read("props.json"));

/** Nothing has that name. The message says what does. */
export class NotFound extends Error {}

const byName = new Map(components.map((c) => [c.name, c]));
const sameWord = (wanted, options) =>
  options.find((option) => option.toLowerCase() === String(wanted).toLowerCase());

const ELSEWHERE = {
  Accordion: "DisclosureGroup",
  AccordionItem: "Disclosure",
  Autocomplete: "ComboBox",
  Banner: "Alert",
  Box: "Stack",
  Callout: "Alert",
  Chip: "Tag",
  Collapsible: "Disclosure",
  Command: "CommandMenu",
  CommandPalette: "CommandMenu",
  DataGrid: "Table",
  DataTable: "Table",
  DateField: "DatePicker",
  DateInput: "DatePicker",
  Divider: "Separator",
  Drawer: "Dialog",
  Dropdown: "MenuTrigger",
  DropdownMenu: "MenuTrigger",
  Flex: "Stack",
  Heading: "Section",
  HoverCard: "Popover",
  HStack: "Stack",
  Input: "TextField",
  InputOTP: "OneTimeCodeField",
  Kanban: "Board",
  List: "GridList",
  ListItem: "GridListItem",
  Loader: "Spinner",
  Modal: "Dialog",
  Navbar: "NavigationMenu",
  PasswordInput: "TextField",
  PinInput: "OneTimeCodeField",
  Popup: "Popover",
  Progress: "ProgressBar",
  Resizable: "SplitView",
  Sheet: "Dialog",
  Snackbar: "ToastRegion",
  Stepper: "ProgressBar",
  Textarea: "TextArea",
  Toast: "ToastRegion",
  Toaster: "ToastRegion",
  Toggle: "ToggleButton",
  Typography: "Text",
  VStack: "Stack",
};
/** The component that does what one from another library does. */
export function fromElsewhere(name) {
  const known = sameWord(name, Object.keys(ELSEWHERE));
  return known && ELSEWHERE[known];
}
const sections = new Map(
  guide
    .split(/^## /m)
    .slice(1)
    .map((s) => [s.slice(0, s.indexOf("\n")), `## ${s.trim()}`]),
);
const rules = [...sections.keys()].filter(
  (t) => !["Components", "Charts", "Editor", "Canvas", "Screen"].includes(t),
);
const guides = new Map(readGuides().map(({ title, text }) => [title, text.trim()]));
const examples = readExamples();
export const topics = [...new Set([...rules, ...guides.keys()])];
export const exampleNames = examples.map(({ name }) => name);

const FILLER = new Set(
  "the and for with that this from into its has have are was not but you your when while something some any one row line put make show see use used want need page component under over each all after before between by lets let which what where who".split(
    " ",
  ),
);
const SAME = {
  amount: "number",
  blur: "private",
  confirm: "ask",
  confirmation: "ask",
  currency: "number",
  delete: "destructive",
  drawer: "side",
  dropdown: "menu",
  detail: "facts",
  edit: "form",
  error: "message",
  failed: "message",
  hide: "private",
  loading: "work",
  modal: "dialog",
  money: "number",
  notification: "message",
  pick: "choose",
  privacy: "private",
  record: "facts",
  remove: "destructive",
  result: "nothing",
  retry: "message",
  scroll: "sticky",
  scrolling: "sticky",
  snackbar: "message",
  spinner: "work",
  subtitle: "title",
  toggle: "switch",
  visible: "sticky",
};
const stem = (word) => word.replace(/(ing|ed|es|s)$/, "").replace(/(.)\1$/, "$1");
const alike = new Map(Object.entries(SAME).map(([from, to]) => [stem(from), stem(to)]));
const terms = (text) =>
  new Set(
    (
      text
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .toLowerCase()
        .match(/[a-z]{3,}/g) ?? []
    )
      .filter((w) => !FILLER.has(w))
      .map(stem)
      .flatMap((w) => (alike.has(w) ? [w, alike.get(w)] : [w])),
  );

export function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        next[j - 1] + 1,
        row[j] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    row = next;
  }
  return row[b.length];
}

export function closest(word, options) {
  const lower = word.toLowerCase();
  const near = options
    .map((o) => ({
      o,
      d:
        (lower.length > 3 && o.toLowerCase().includes(lower)) ||
        (o.length > 3 && lower.includes(o.toLowerCase()))
          ? 1
          : distance(lower, o.toLowerCase()),
    }))
    .sort((a, b) => a.d - b.d)[0];
  return near && near.d <= Math.max(1, Math.floor(word.length / 3)) ? near.o : undefined;
}

export function listComponents() {
  return [...new Set(components.map((c) => c.from))]
    .map((from) => {
      const rows = components
        .filter((c) => c.from === from)
        .map(
          (c) =>
            `- ${c.name}: ${c.description.replace(/\s+/g, " ").split(/(?<=\.)\s/)[0]}`,
        );
      return `Import from ${from}\n${rows.join("\n")}`;
    })
    .join("\n\n");
}

export function getComponent(wanted) {
  const name = sameWord(wanted, [...byName.keys()]) ?? wanted;
  const component = byName.get(name);
  const shape = guide.indexOf(`\n### ${name} (type)\n`);
  if (!component && shape >= 0)
    return guide.slice(shape + 1, guide.indexOf("\n##", shape + 1)).trim();
  if (!component) {
    const same = fromElsewhere(name);
    if (same) return `There is no ${name}. Use ${same}.\n\n${getComponent(same)}`;
    const near = closest(name, [...byName.keys()]);
    throw new NotFound(
      `There is no ${name}.${near ? ` Did you mean ${near}?` : ""} Search for what you need in plain words instead.`,
    );
  }
  const start = guide.indexOf(`\n### ${name}\n`);
  if (start < 0) return `${name}: ${component.description}`;
  const end = guide.slice(start + 1).search(/\n##+ /);
  const family = components
    .filter((c) => c.group === component.group && c.name !== name)
    .map((c) => c.name);
  return [
    `Import from \`${component.from}\`.`,
    guide.slice(start + 1, end < 0 ? undefined : start + 1 + end).trim(),
    family.length ? `Used with: ${family.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Several at once. A name that isn't there only fails when none of them are. */
export function getComponents(wanted, between = "\n\n") {
  let found = 0;
  const parts = wanted.map((name) => {
    try {
      const text = getComponent(name);
      found++;
      return text;
    } catch (error) {
      if (!(error instanceof NotFound)) throw error;
      return error.message;
    }
  });
  const text = parts.join(between);
  if (!found) throw new NotFound(text);
  return text;
}

const choices = (sections.get("Which one") ?? "")
  .split("\n")
  .filter((l) => l.startsWith("| ") && !l.startsWith("| You want"))
  .flatMap((l) => {
    const [want, use] = l.slice(2, -2).split(" | ");
    const wants = want.split(" / ");
    const uses = use.split(" / ");
    const pairs =
      wants.length === uses.length ? wants.map((w, i) => [w, uses[i]]) : [[want, use]];
    const shared = want.includes(": ") ? `${want.split(": ")[0]}: ` : "";
    return pairs.map(([w, u], i) => ({ want: i ? shared + w : w, use: u }));
  });

const entries = components.map((c) => ({
  c,
  name: terms(c.name),
  about: terms(c.description),
  choice: terms(
    choices
      .filter((r) => [...r.use.matchAll(/`(\w+)/g)][0]?.[1] === c.name)
      .map((r) => r.want)
      .join(" "),
  ),
  props: c.props.map((p) => ({
    ...p,
    terms: terms(`${p.name} ${p.description.split(/(?<=\.)\s/)[0]}`),
  })),
}));
const howCommon = new Map();
for (const e of entries)
  for (const t of new Set([...e.name, ...e.about, ...e.choice]))
    howCommon.set(t, (howCommon.get(t) ?? 0) + 1);
const weight = (t) => Math.log(1 + entries.length / (1 + (howCommon.get(t) ?? 0)));

export function findComponent(need) {
  const wanted = [...terms(need)];
  const named = new Set(
    (need.match(/[A-Za-z]{3,}/g) ?? []).map(fromElsewhere).filter(Boolean),
  );
  const score = (set) =>
    wanted.filter((t) => set.has(t)).reduce((sum, t) => sum + weight(t), 0);
  const rows = choices
    .map((r) => ({ ...r, s: score(terms(`${r.want} ${r.use}`)) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);
  const matches = entries
    .map((e) => {
      const prop = e.props
        .map((p) => ({ ...p, s: score(p.terms) }))
        .sort((a, b) => b.s - a.s)[0];
      return {
        c: e.c,
        prop: prop?.s > 0 ? prop : null,
        s:
          (named.has(e.c.name) ? 6 : 0) +
          score(e.name) * 2 +
          score(e.choice) * 2 +
          score(e.about) +
          (prop?.description ? prop.s * 0.8 : 0),
      };
    })
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 6);
  const page = examples
    .map((e) => ({ e, s: score(terms(`${e.name} ${e.description}`)) }))
    .sort((a, b) => b.s - a.s)[0];
  if (!rows.length && !matches.length)
    return "Nothing matches. List every component to be sure. If it isn't there, tell the user instead of building it by hand.";
  return [
    rows.length
      ? `| You want | Use |\n|---|---|\n${rows.map((r) => `| ${r.want} | ${r.use} |`).join("\n")}`
      : "",
    matches
      .map(
        ({ c, prop }) =>
          `- ${c.name}: ${c.description.replace(/\s+/g, " ")}${prop?.description ? ` See \`${prop.name}\`: ${prop.description.replace(/\s+/g, " ")}` : ""}`,
      )
      .join("\n"),
    page?.s > 0 && wanted.length > 1
      ? `A whole page like it: ${page.e.name}. ${page.e.description}`
      : "",
    "Read the docs of the ones that fit before using them.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function getGuide(topic) {
  if (!topic)
    return `${rules.map((t) => sections.get(t)).join("\n\n")}\n\nThere is more on: ${[...guides.keys()].join(", ")}.`;
  const name = sameWord(topic, topics);
  if (!name)
    throw new NotFound(`There is no topic ${topic}. Topics: ${topics.join(", ")}`);
  return guides.get(name) ?? sections.get(name);
}

export function getExample(name) {
  if (!name) return examples.map((e) => `- ${e.name}: ${e.description}`).join("\n");
  const known = sameWord(name, exampleNames);
  if (!known)
    throw new NotFound(
      `There is no example ${name}. Examples: ${exampleNames.join(", ")}`,
    );
  return examples.find((e) => e.name === known).code;
}

const EVERYWHERE = [
  "id",
  "className",
  "style",
  "title",
  "role",
  "slot",
  "dir",
  "lang",
  "hidden",
  "inert",
  "tabIndex",
  "autoFocus",
  "draggable",
  "translate",
];

export const accepts = (name, prop) =>
  /^(aria|data)-/.test(prop) ||
  ["key", "ref", "children"].includes(prop) ||
  (accepted.components[name] ?? []).includes(prop) ||
  (accepted.takesHtml.includes(name) &&
    (EVERYWHERE.includes(prop) ||
      (/^on[A-Z]/.test(prop) && accepted.html.includes(prop))));

export const propsOf = (name) => byName.get(name)?.props ?? [];
export const fromOf = (name) => byName.get(name)?.from;
export const isComponent = (name) => byName.has(name);
export const exportedNames = accepted.exports;
export const isExported = (name) => accepted.exports.includes(name);
export const isToken = (name) => accepted.tokens.includes(name);
export const nearToken = (name) => closest(name, accepted.tokens);
export const names = [...byName.keys()];
