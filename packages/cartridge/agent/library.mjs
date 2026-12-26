import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

export const guide = read("llms.txt");
export const components = JSON.parse(read("components.json"));
const accepted = JSON.parse(read("props.json"));

const byName = new Map(components.map((c) => [c.name, c]));
const sections = new Map(
  guide
    .split(/^## /m)
    .slice(1)
    .map((s) => [s.slice(0, s.indexOf("\n")), `## ${s.trim()}`]),
);
export const topics = [...sections.keys()].filter(
  (t) => t !== "Components" && t !== "Charts",
);

const words = (text) => text.toLowerCase().match(/[a-z]{3,}/g) ?? [];
const stem = (word) => word.replace(/(ing|ed|es|s)$/, "");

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
        o.toLowerCase().includes(lower) || lower.includes(o.toLowerCase())
          ? 1
          : distance(lower, o.toLowerCase()),
    }))
    .sort((a, b) => a.d - b.d)[0];
  return near && near.d <= Math.max(1, Math.floor(word.length / 3)) ? near.o : undefined;
}

export function listComponents() {
  return ["@longplay/cartridge", "@longplay/cartridge/charts"]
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

export function getComponent(name) {
  const component = byName.get(name);
  if (!component) {
    const near = closest(name, [...byName.keys()]);
    return `There is no ${name}.${near ? ` Did you mean ${near}?` : ""} Use find_component to describe what you need.`;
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

export function findComponent(need) {
  const wanted = new Set(words(need).map(stem));
  const score = (text) =>
    new Set(
      words(text)
        .map(stem)
        .filter((w) => wanted.has(w)),
    ).size;
  const rows = (sections.get("Which one") ?? "")
    .split("\n")
    .filter((l) => l.startsWith("| ") && !l.startsWith("| You want"))
    .map((l) => ({ l, s: score(l) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);
  const matches = components
    .map((c) => ({
      c,
      s: score(c.name.replace(/([a-z])([A-Z])/g, "$1 $2")) * 3 + score(c.description),
    }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 6);
  if (!rows.length && !matches.length)
    return "Nothing matches. Use list_components to see everything. If it isn't there, tell the user instead of building it by hand.";
  return [
    rows.length
      ? `| You want | Use |\n|---|---|\n${rows.map((r) => r.l).join("\n")}`
      : "",
    matches
      .map(({ c }) => `- ${c.name}: ${c.description.replace(/\s+/g, " ")}`)
      .join("\n"),
    "Call get_component for the props and an example.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function getGuide(topic) {
  if (!topic) return topics.map((t) => sections.get(t)).join("\n\n");
  return (
    sections.get(topic) ?? `There is no topic ${topic}. Topics: ${topics.join(", ")}`
  );
}

export const accepts = (name, prop) =>
  /^(aria|data)-/.test(prop) ||
  ["key", "ref", "children"].includes(prop) ||
  (accepted.components[name] ?? []).includes(prop) ||
  (accepted.takesHtml.includes(name) && accepted.html.includes(prop));

export const propsOf = (name) => byName.get(name)?.props ?? [];
export const isComponent = (name) => byName.has(name);
export const names = [...byName.keys()];
