import { Check, Copy } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { StringsContext } from "../../provider/ui-provider";
import { highlight, languageOf } from "../../utils/highlight";
import { Button } from "../button";
import { toastQueue } from "../toast";
import { CodeFrame } from "./code-frame";
import { CodeText } from "./code-text";

export interface CodeBlockProps extends Omit<
  ComponentProps<"figure">,
  "title" | "children"
> {
  /** The code to show */
  code: string;
  /** What it is written in, such as `tsx`, `sql` or `bash`, for its colours. Read from the end of `title` when left out. */
  language?: string;
  /** Above the code, such as the name of the file */
  title?: string;
  /** Buttons on the right, before the one that copies */
  actions?: ReactNode;
  /** Numbers every line */
  showLineNumbers?: boolean;
  /** The number of the first line */
  firstLine?: number;
  /** The numbers of the lines to point out */
  markedLines?: number[];
  /** Breaks long lines instead of scrolling sideways */
  isWrapped?: boolean;
}

function CopyButton({ text }: { text: string }) {
  const strings = useContext(StringsContext);
  const [isCopied, setCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);
  return (
    <Button
      isIconOnly
      size="sm"
      variant="ghost"
      aria-label={isCopied ? strings.copiedLabel : strings.copyLabel}
      onPress={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          toastQueue.add(strings.actionFailed, { tone: "danger" });
        }
      }}
    >
      {isCopied ? (
        <Check size={16} aria-hidden="true" />
      ) : (
        <Copy size={16} aria-hidden="true" />
      )}
    </Button>
  );
}

/**
 * Code to read or copy, in colour. For what changed in it use `Diff`; for a word of code in a
 * sentence use `Text isCode`.
 *
 * @example
 * <CodeBlock title="greet.ts" code={'export const greet = (name: string) => `Hi ${name}`;'} />
 *
 * @example
 * <CodeBlock language="bash" showLineNumbers markedLines={[2]} code={"npm install\nnpm run dev"} />
 */
export function CodeBlock({
  code,
  language,
  title,
  actions,
  showLineNumbers = false,
  firstLine = 1,
  markedLines = [],
  isWrapped = false,
  "aria-label": label,
  ...props
}: CodeBlockProps) {
  const strings = useContext(StringsContext);
  const text = code.replace(/\n$/, "");
  const lines = useMemo(
    () => highlight(text, language ?? (title && languageOf(title))),
    [text, language, title],
  );
  return (
    <CodeFrame
      {...props}
      title={title}
      actions={
        <>
          {actions}
          <CopyButton text={text} />
        </>
      }
    >
      <pre
        className="ct-code__text"
        role="region"
        tabIndex={0}
        aria-label={label ?? title ?? strings.codeLabel}
        data-numbered={showLineNumbers || undefined}
        data-wrapped={isWrapped || undefined}
      >
        <code>
          {lines.map((tokens, i) => (
            <span
              key={i}
              className="ct-code__line"
              data-line={showLineNumbers ? firstLine + i : undefined}
              data-marked={markedLines.includes(firstLine + i) || undefined}
            >
              <CodeText tokens={tokens} />
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </CodeFrame>
  );
}
