import { UnfoldVertical } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import { type Key } from "react-aria-components";
import { StringsContext } from "../../provider/ui-provider";
import { type DiffLine, diffLines, readPatch } from "../../utils/diff-lines";
import { highlight, languageOf, type Token } from "../../utils/highlight";
import { cx } from "../../utils/cx";
import { useIsPhone } from "../../utils/use-is-phone";
import { CodeFrame } from "../code-block/code-frame";
import { CodeText } from "../code-block/code-text";
import { Disclosure, DisclosureGroup } from "../disclosure";

interface DiffSource {
  /** The old text. Empty for a new file. */
  before?: string;
  /** The new text. Empty for a file that is gone. */
  after?: string;
  /** One file's patch from Git or GitHub, instead of `before` and `after` */
  patch?: string;
  /** What it is written in, such as `tsx`, for its colours. Read from the end of `title` when left out. */
  language?: string;
}

interface DiffLook {
  /** `unified` is one column, `split` puts old and new side by side. A phone always shows one. */
  layout?: "unified" | "split";
  /** How many unchanged lines stay around each change. The rest open with a press. */
  contextLines?: number;
}

export interface DiffProps
  extends Omit<ComponentProps<"figure">, "title" | "children">, DiffSource, DiffLook {
  /** Above the changes, such as the name of the file */
  title?: string;
  /** Buttons on the right of the title */
  actions?: ReactNode;
}

interface Line extends DiffLine {
  tokens: Token[];
}

type Part = { id: string; lines: Line[]; isFolded: boolean } | { id: string; gap: true };

const linesFor = ({ before = "", after = "", patch }: DiffSource) =>
  patch === undefined ? [diffLines(before, after)] : readPatch(patch);

function colour(parts: DiffLine[][], source: DiffSource, language?: string): Line[][] {
  if (source.patch !== undefined)
    return parts.map((lines) =>
      lines.map((line) => ({ ...line, tokens: highlight(line.text, language)[0]! })),
    );
  const read = (text = "") => highlight(text.replaceAll("\r\n", "\n"), language);
  const old = read(source.before);
  const now = read(source.after);
  return parts.map((lines) =>
    lines.map((line) => ({
      ...line,
      tokens: (line.after ? now[line.after - 1] : old[line.before! - 1]) ?? [],
    })),
  );
}

function fold(lines: Line[], context: number, prefix: string): Part[] {
  const parts: Part[] = [];
  const add = (from: number, to: number, isFolded: boolean) => {
    if (to > from)
      parts.push({ id: `${prefix}-${from}`, lines: lines.slice(from, to), isFolded });
  };
  let start = 0;
  while (start < lines.length) {
    let end = start;
    while (end < lines.length && lines[end]!.kind === "same") end++;
    const from = start === 0 ? start : Math.min(start + context, end);
    const to = end === lines.length ? end : Math.max(end - context, from);
    const isWorthIt = to - from > 3;
    add(start, isWorthIt ? from : end, false);
    if (isWorthIt) {
      add(from, to, true);
      add(to, end, false);
    }
    start = end;
    while (end < lines.length && lines[end]!.kind !== "same") end++;
    add(start, end, false);
    start = end;
  }
  return parts;
}

const partsOf = (
  all: DiffLine[][],
  source: DiffSource,
  context: number,
  language?: string,
): Part[] =>
  colour(all, source, language).flatMap((lines, i) => {
    const parts = fold(lines, context, String(i));
    return source.patch !== undefined && (i > 0 || (lines[0]?.before ?? 0) > 1)
      ? [{ id: `gap-${i}`, gap: true as const }, ...parts]
      : parts;
  });

function sideBySide(lines: Line[]): [Line | undefined, Line | undefined][] {
  const rows: [Line | undefined, Line | undefined][] = [];
  let at = 0;
  while (at < lines.length) {
    if (lines[at]!.kind === "same") {
      rows.push([lines[at], lines[at]]);
      at++;
      continue;
    }
    const start = at;
    while (at < lines.length && lines[at]!.kind !== "same") at++;
    const run = lines.slice(start, at);
    const removed = run.filter(({ kind }) => kind === "removed");
    const added = run.filter(({ kind }) => kind === "added");
    for (let i = 0; i < Math.max(removed.length, added.length); i++)
      rows.push([removed[i], added[i]]);
  }
  return rows;
}

const SIGNS = { same: "", added: "+", removed: "−" };

function CodeCells({ line, number }: { line?: Line; number?: number }) {
  const strings = useContext(StringsContext);
  const says = { same: "", added: strings.addedLabel, removed: strings.removedLabel };
  const kind = line?.kind ?? "same";
  return (
    <>
      <td className="ct-diff__number" data-kind={line ? kind : "none"}>
        {number}
      </td>
      <td className="ct-diff__code" data-kind={line ? kind : "none"}>
        <span
          className="ct-diff__sign"
          role="img"
          aria-label={says[kind] || undefined}
          aria-hidden={kind === "same" || undefined}
        >
          {SIGNS[kind]}
        </span>
        {line && <CodeText tokens={line.tokens} spans={line.spans} />}
      </td>
    </>
  );
}

function Lines({ lines, isSplit }: { lines: Line[]; isSplit: boolean }) {
  if (isSplit)
    return sideBySide(lines).map(([old, now], i) => (
      <tr key={i}>
        <CodeCells line={old} number={old?.before} />
        <CodeCells line={now} number={now?.after} />
      </tr>
    ));
  return lines.map((line, i) => (
    <tr key={i}>
      <td className="ct-diff__number" data-kind={line.kind}>
        {line.before}
      </td>
      <CodeCells line={line} number={line.after} />
    </tr>
  ));
}

function Counts({ lines }: { lines: DiffLine[][] }) {
  const strings = useContext(StringsContext);
  const count = (kind: string) => lines.flat().filter((l) => l.kind === kind).length;
  const added = count("added");
  const removed = count("removed");
  return (
    <span
      className="ct-diff__counts"
      role="img"
      aria-label={`${added} ${strings.addedLabel}, ${removed} ${strings.removedLabel}`}
    >
      <span data-kind="added">+{added}</span> <span data-kind="removed">−{removed}</span>
    </span>
  );
}

const useLines = ({ before, after, patch }: DiffSource) =>
  useMemo(() => linesFor({ before, after, patch }), [before, after, patch]);

function Changes({
  title,
  language = title && languageOf(title),
  layout = "unified",
  contextLines = 3,
  before,
  after,
  patch,
  lines,
  "aria-label": label,
}: Omit<DiffProps, "ref"> & { lines: DiffLine[][] }) {
  const strings = useContext(StringsContext);
  const isPhone = useIsPhone();
  const isSplit = layout === "split" && !isPhone;
  const parts = useMemo(
    () => partsOf(lines, { before, after, patch }, contextLines, language),
    [lines, before, after, patch, contextLines, language],
  );
  const [opened, setOpened] = useState({ parts, ids: [] as string[] });
  const ids = opened.parts === parts ? opened.ids : [];
  const hasChanges = parts.some(
    (part) => "lines" in part && part.lines.some(({ kind }) => kind !== "same"),
  );
  if (!hasChanges) return <p className="ct-diff__empty">{strings.nothingChanged}</p>;
  const columns = isSplit ? 4 : 3;
  return (
    <table
      className="ct-diff__table"
      aria-label={label ?? title ?? strings.changesLabel}
      data-layout={isSplit ? "split" : "unified"}
    >
      <colgroup>
        <col className="ct-diff__number-col" />
        {isSplit && <col />}
        <col className="ct-diff__number-col" />
        <col />
      </colgroup>
      {parts.map((part) => (
        <tbody key={part.id} tabIndex={"gap" in part || !part.isFolded ? undefined : -1}>
          {"gap" in part ? (
            <tr>
              <td className="ct-diff__gap" colSpan={columns}>
                …
              </td>
            </tr>
          ) : part.isFolded && !ids.includes(part.id) ? (
            <tr>
              <td className="ct-diff__fold" colSpan={columns}>
                <button
                  type="button"
                  className="ct-unfold"
                  onClick={(event) => {
                    event.currentTarget.closest("tbody")!.focus({ preventScroll: true });
                    setOpened({ parts, ids: [...ids, part.id] });
                  }}
                >
                  <UnfoldVertical size={14} aria-hidden="true" />
                  {part.lines.length} {strings.unchangedLabel}
                </button>
              </td>
            </tr>
          ) : (
            <Lines lines={part.lines} isSplit={isSplit} />
          )}
        </tbody>
      ))}
    </table>
  );
}

function useCounts({ before, after, patch }: DiffSource) {
  return useMemo(() => linesFor({ before, after, patch }), [before, after, patch]);
}

/**
 * What changed in a file or any other plain text, line by line, with the changed words marked.
 * For several files use `DiffList`; for pages made with `Editor` use `DocumentDiff`.
 *
 * @example
 * <Diff title="greet.ts" before={'const hi = "Hello";'} after={'const hi = "Hello there";'} />
 *
 * @example
 * <Diff
 *   title="budget.sql"
 *   layout="split"
 *   before={"select category\nfrom spending"}
 *   after={"select category\nfrom monthly_spending"}
 * />
 */
export function Diff({
  before,
  after,
  patch,
  language,
  layout,
  contextLines,
  title,
  actions,
  "aria-label": label,
  ...props
}: DiffProps) {
  const source = { before, after, patch };
  const lines = useLines(source);
  return (
    <CodeFrame
      {...props}
      title={title}
      detail={title ? <Counts lines={lines} /> : undefined}
      actions={actions}
    >
      <Changes
        {...source}
        lines={lines}
        title={title}
        language={language}
        layout={layout}
        contextLines={contextLines}
        aria-label={label}
      />
    </CodeFrame>
  );
}

/** One changed file. */
export interface DiffFile extends DiffSource {
  /** Its name, with its folder */
  title: string;
}

export interface DiffListProps extends Omit<ComponentProps<"div">, "children">, DiffLook {
  /** The files that changed. Each `title` can appear once. */
  files: DiffFile[];
  /** The `title`s of the files that are open */
  expandedKeys?: Iterable<Key>;
  /** The files that are open at first. All of them when left out. */
  defaultExpandedKeys?: Iterable<Key>;
  /** Runs when someone opens or closes a file */
  onExpandedChange?: (keys: Set<Key>) => void;
}

function FileChanges({ file, ...look }: DiffLook & { file: DiffFile }) {
  const lines = useLines(file);
  return (
    <Disclosure
      id={file.title}
      title={file.title}
      detail={<Counts lines={lines} />}
      isPadded={false}
    >
      <div className="ct-code ct-diff-list__file">
        <Changes {...file} {...look} lines={lines} />
      </div>
    </Disclosure>
  );
}

/**
 * Every file in a change, each with its `Diff`. Pressing a name closes the ones you have read.
 *
 * @example
 * <DiffList
 *   files={[
 *     { title: "greet.ts", before: 'const hi = "Hello";', after: 'const hi = "Hi";' },
 *     { title: "notes.md", before: "", after: "Say hi." },
 *   ]}
 * />
 */
export function DiffList({
  files,
  layout,
  contextLines,
  expandedKeys,
  defaultExpandedKeys = files.map(({ title }) => title),
  onExpandedChange,
  className,
  ...props
}: DiffListProps) {
  return (
    <div {...props} className={cx("ct-diff-list", className)}>
      <DisclosureGroup
        allowsMultipleExpanded
        expandedKeys={expandedKeys}
        defaultExpandedKeys={defaultExpandedKeys}
        onExpandedChange={onExpandedChange}
      >
        {files.map((file) => (
          <FileChanges
            key={file.title}
            file={file}
            layout={layout}
            contextLines={contextLines}
          />
        ))}
      </DisclosureGroup>
    </div>
  );
}
