import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { checkCode, checkStyles, fixCode } from "./check.mjs";

const CHECKED = /\.([jt]sx|css|s[ac]ss|less)$/;
const SKIPPED = ["node_modules", "dist"];

const isStyles = (file) => !/[jt]sx$/.test(file);

/** Whether it is a folder, or a file the check knows how to read. */
export const canCheck = (target) =>
  statSync(target).isDirectory() || CHECKED.test(target);

export function filesIn(target) {
  if (!existsSync(target)) return [];
  if (!statSync(target).isDirectory()) return CHECKED.test(target) ? [target] : [];
  return readdirSync(target, { withFileTypes: true })
    .filter((e) => !e.name.startsWith(".") && !SKIPPED.includes(e.name))
    .flatMap((e) => filesIn(path.join(target, e.name)));
}

/** Files that differ from the last commit, and new ones. */
export function changedFiles(cwd = process.cwd()) {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    })
      .split("\0")
      .filter(Boolean);
  const names = [
    ...git("diff", "--name-only", "--relative", "-z", "HEAD"),
    ...git("ls-files", "--others", "--exclude-standard", "-z"),
  ];
  return [...new Set(names)]
    .filter(
      (f) => CHECKED.test(f) && !f.split("/").some((part) => SKIPPED.includes(part)),
    )
    .map((f) => path.join(cwd, f))
    .filter((f) => existsSync(f));
}

/** What is wrong in some files. With `isFixing` the safe ones are put right in the file first. */
export function checkFiles(files, { isFixing = false } = {}) {
  let fixed = 0;
  const problems = files.flatMap((file) => {
    let code = readFileSync(file, "utf8");
    if (isStyles(file)) return checkStyles(code).map((p) => ({ file, ...p }));
    if (isFixing) {
      const better = fixCode(code);
      if (better.count) writeFileSync(file, better.code);
      fixed += better.count;
      code = better.code;
    }
    return checkCode(code).map((p) => ({ file, ...p }));
  });
  return { problems, fixed };
}

export const inWords = ({ file, line, level, message }) =>
  `${file}:${line} ${level === "advice" ? "Advice: " : ""}${message}`;

/**
 * What an agent's editor asks after each change. Gives the words to send back, or nothing when the
 * file is fine or has nothing to do with Cartridge.
 */
export function answerHook(input) {
  let event;
  try {
    event = JSON.parse(input);
  } catch {
    return "";
  }
  const named = event?.tool_input?.file_path;
  if (typeof named !== "string" || !CHECKED.test(named)) return "";
  const file = path.resolve(event.cwd ?? ".", named);
  if (!existsSync(file) || file.split(path.sep).some((part) => SKIPPED.includes(part)))
    return "";
  const code = readFileSync(file, "utf8");
  if (!isStyles(file) && !code.includes("@longplay/cartridge")) return "";
  const problems = checkFiles([file]).problems.filter((p) => p.level === "error");
  if (!problems.length) return "";
  const canFix = problems.some((p) => p.fix);
  return [
    "Cartridge found something to put right:",
    ...problems.map(inWords),
    canFix
      ? `npx cartridge check --fix ${JSON.stringify(file)} puts the plain renames right. Read the file again afterwards.`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}
