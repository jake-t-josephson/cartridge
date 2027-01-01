import { File, RotateCw, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useContext } from "react";
import { StringsContext } from "../../provider/ui-provider";
import { hasContent } from "../../utils/has-content";
import { cx } from "../../utils/cx";
import { Button } from "../button";
import { Link } from "../link";
import { ProgressBar } from "../progress-bar";
import { Spinner } from "../spinner";

export interface AttachmentProps extends Omit<
  ComponentProps<"div">,
  "title" | "children"
> {
  /** What the file is called */
  title: string;
  /** A short fact about it, such as its size */
  detail?: ReactNode;
  /** A small picture of it, such as an `img` with an empty `alt`, or an icon. A sheet of paper without one. */
  picture?: ReactNode;
  /** Where it opens, in a new tab */
  href?: string;
  /** While it is being sent */
  isPending?: boolean;
  /** How much of it is sent, from 0 to 100, while `isPending`. Leave it out when unknown. */
  value?: number;
  /** What went wrong. Shown instead of `detail`. */
  errorMessage?: ReactNode;
  /** Shows a button that tries again, with an `errorMessage` */
  onRetry?: () => void;
  /** Shows a button that takes the file away, or stops sending it */
  onRemove?: () => void;
}

/**
 * One file with a message, a task or a form: its name, how far it is sent, and what went wrong.
 * Several in a `Stack` fill its width and lose their box on a phone. With `isWrapped` they stand
 * side by side, such as in the `tags` of a `ChatInput`. To pick a file
 * use `FileButton`; for one picture that stays on show use `ImageField`.
 *
 * @example
 * <Attachment title="tickets.pdf" detail="2 MB" href="/files/tickets.pdf" />
 *
 * @example
 * <Attachment title="beach.jpg" isPending value={40} onRemove={() => console.log("stop")} />
 *
 * @example
 * <Attachment
 *   title="film.mov"
 *   errorMessage="Too big, 25 MB at most"
 *   onRetry={() => console.log("again")}
 *   onRemove={() => console.log("away")}
 * />
 */
export function Attachment({
  title,
  detail,
  picture,
  href,
  isPending = false,
  value,
  errorMessage,
  onRetry,
  onRemove,
  className,
  ...props
}: AttachmentProps) {
  const strings = useContext(StringsContext);
  const hasFailed = Boolean(errorMessage);
  const isKnown = isPending && value !== undefined;
  return (
    <div
      role="group"
      aria-label={title}
      aria-busy={isPending || undefined}
      {...props}
      className={cx("ct-attachment", className)}
      data-invalid={hasFailed || undefined}
    >
      <span className="ct-attachment__picture" aria-hidden={!isPending || undefined}>
        {isPending && !isKnown ? (
          <Spinner size="sm" />
        ) : (
          (picture ?? <File size={20} aria-hidden="true" />)
        )}
      </span>
      <div className="ct-attachment__about">
        {href && !isPending ? (
          <Link
            isQuiet
            href={href}
            target="_blank"
            rel="noreferrer"
            className="ct-attachment__title"
          >
            {title}
          </Link>
        ) : (
          <span className="ct-attachment__title">{title}</span>
        )}
        {isKnown && !hasFailed ? (
          <ProgressBar aria-label={title} value={value} size="sm" showValue={false} />
        ) : (
          hasContent(hasFailed ? errorMessage : detail) && (
            <span
              className="ct-attachment__detail"
              role={hasFailed ? "alert" : undefined}
            >
              {hasFailed ? errorMessage : detail}
            </span>
          )
        )}
      </div>
      {hasFailed && onRetry && (
        <Button
          isIconOnly
          showTooltip
          size="sm"
          variant="ghost"
          aria-label={`${strings.retryLabel}: ${title}`}
          onPress={onRetry}
        >
          <RotateCw size={16} aria-hidden="true" />
        </Button>
      )}
      {onRemove && (
        <Button
          isIconOnly
          showTooltip
          size="sm"
          variant="ghost"
          aria-label={`${strings.removeLabel} ${title}`}
          onPress={onRemove}
        >
          <X size={16} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
