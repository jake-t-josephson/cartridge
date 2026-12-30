import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const filesOf = (name, ending) =>
  readdirSync(path.join(root, name))
    .filter((file) => file.endsWith(ending))
    .sort()
    .map((file) => ({
      name: file.slice(0, -ending.length),
      text: readFileSync(path.join(root, name, file), "utf8"),
    }));

export const readExamples = () =>
  filesOf("examples", ".tsx").map(({ name, text }) => ({
    name,
    description: text.match(/\/\*\* (.+?) \*\/\nexport default/s)?.[1] ?? "",
    code: text,
  }));

export const readGuides = () =>
  filesOf("guides", ".md").map(({ name, text }) => ({
    name,
    title: text.match(/^# (.+)$/m)[1],
    text,
  }));
