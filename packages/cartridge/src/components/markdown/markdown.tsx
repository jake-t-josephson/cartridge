import { type ComponentProps, type ReactNode, createElement, useMemo } from "react";
import { cx } from "../../utils/cx";
import { CodeBlock } from "../code-block";
import { Link } from "../link";
import { type Block, type Inline, readMarkdown } from "./read-markdown";

export interface MarkdownProps extends Omit<ComponentProps<"div">, "children"> {
  /** The Markdown to show. It can grow while an agent is still writing. */
  children: string;
  /** Keeps the line breaks people typed, such as in a comment */
  isMultiline?: boolean;
  /** The level of a `#` heading on the page. The others follow. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

const isElsewhere = (href: string) => /^https?:/i.test(href);

const showInline = (parts: Inline[]): ReactNode[] =>
  parts.map((part, i) => {
    switch (part.type) {
      case "text":
        return part.text;
      case "code":
        return <code key={i}>{part.text}</code>;
      case "break":
        return <br key={i} />;
      case "link":
        return (
          <Link
            key={i}
            href={part.href}
            {...(isElsewhere(part.href) && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
          >
            {showInline(part.children)}
          </Link>
        );
      default:
        return createElement(part.type, { key: i }, ...showInline(part.children));
    }
  });

function List({ list, top }: { list: Extract<Block, { type: "list" }>; top: number }) {
  const hasTasks = list.items.some(({ isDone }) => isDone !== undefined);
  const items = list.items.map(({ isDone, children }, i) => {
    const [first, ...rest] = children;
    const isShort = first?.type === "paragraph";
    const content = (
      <>
        {isShort ? (
          <p>{showInline(first.children)}</p>
        ) : (
          first && <Blocks blocks={[first]} top={top} />
        )}
        <Blocks blocks={rest} top={top} />
      </>
    );
    if (!hasTasks) return <li key={i}>{content}</li>;
    return (
      <li key={i} data-checked={isDone}>
        {isDone !== undefined && (
          <label>
            <input
              type="checkbox"
              checked={isDone}
              disabled
              aria-label={isShort ? wordsOf(first.children) : undefined}
            />
          </label>
        )}
        <div>{content}</div>
      </li>
    );
  });
  if (list.start !== undefined) return <ol start={list.start}>{items}</ol>;
  return <ul data-type={hasTasks ? "taskList" : undefined}>{items}</ul>;
}

const wordsOf = (parts: Inline[]): string =>
  parts
    .map((part) =>
      "children" in part ? wordsOf(part.children) : "text" in part ? part.text : " ",
    )
    .join("");

function Blocks({ blocks, top }: { blocks: Block[]; top: number }) {
  return blocks.map((block, i) => {
    switch (block.type) {
      case "paragraph":
        return <p key={i}>{showInline(block.children)}</p>;
      case "heading":
        return createElement(
          `h${Math.min(top + block.level - 1, 6)}`,
          { key: i, "data-level": Math.min(block.level, 3) },
          ...showInline(block.children),
        );
      case "code":
        return <CodeBlock key={i} code={block.code} language={block.language} />;
      case "quote":
        return (
          <blockquote key={i}>
            <Blocks blocks={block.children} top={top} />
          </blockquote>
        );
      case "list":
        return <List key={i} list={block} top={top} />;
      case "divider":
        return <hr key={i} />;
      case "table":
        return (
          <div
            key={i}
            className="tableWrapper"
            tabIndex={0}
            role="group"
            aria-label={block.head.map(wordsOf).join(", ")}
          >
            <table>
              <thead>
                <tr>
                  {block.head.map((cell, at) => (
                    <th key={at}>{showInline(cell)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, at) => (
                  <tr key={at}>
                    {row.map((cell, column) => (
                      <td key={column}>{showInline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
    }
  });
}

/**
 * Shows Markdown someone else wrote, such as a comment or an agent's reply: headings, lists,
 * tables, links and code. HTML in it stays text, and images become links, so nothing loads by
 * itself. To let people write, use `Editor`.
 *
 * @example
 * <Markdown>{"Three bills are **due this week**:\n\n- Rent\n- City Water\n- Netflix"}</Markdown>
 */
export function Markdown({
  children,
  isMultiline = false,
  headingLevel = 3,
  className,
  ...props
}: MarkdownProps) {
  const blocks = useMemo(
    () => readMarkdown(children, isMultiline),
    [children, isMultiline],
  );
  return (
    <div {...props} className={cx("ct-prose", className)}>
      <Blocks blocks={blocks} top={headingLevel} />
    </div>
  );
}
