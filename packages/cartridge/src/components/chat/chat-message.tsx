import type { ComponentProps, ReactNode } from "react";
import { useStrings } from "../../provider/ui-provider";
import { hasContent } from "../../utils/has-content";
import { cx } from "../../utils/cx";
import { Link } from "../link";

/** A page an answer is based on. */
export interface ChatSource {
  /** What the page is called */
  title: string;
  /** Where it opens, in a new tab */
  href: string;
  /** A short fact about it, such as the site it's on */
  detail?: string;
}

export interface ChatMessageProps extends Omit<ComponentProps<"article">, "title"> {
  /** What it says. For an agent's reply, a `Markdown`. */
  children?: ReactNode;
  /** Written by the person looking at it: on the right, in a bubble */
  isOwn?: boolean;
  /** Who wrote it */
  title?: string;
  /** On the right of the title, such as the time */
  detail?: ReactNode;
  /** Beside the title, such as an `Avatar` */
  picture?: ReactNode;
  /** Pictures sent with it. Pressing one opens it in a new tab. */
  images?: readonly { src: string; alt: string }[];
  /** The pages an answer is based on, under it and numbered. In the text, point at one with a link such as `[1](https://…)`. */
  sources?: readonly ChatSource[];
  /** Buttons under it, such as one that copies it */
  actions?: ReactNode;
}

/**
 * One message in a `Chat`. Your own is a bubble on the right; the others use the whole width, so
 * long answers stay easy to read.
 *
 * @example
 * <ChatMessage title="Claude" detail="9:41">
 *   <Markdown>{"You have **three bills** this week."}</Markdown>
 * </ChatMessage>
 *
 * @example
 * <ChatMessage isOwn>What's due this week?</ChatMessage>
 *
 * @example
 * <ChatMessage
 *   title="Claude"
 *   sources={[{ title: "Opening hours", href: "https://example.com/hours", detail: "example.com" }]}
 * >
 *   <Markdown>{"It's closed on Mondays [1](https://example.com/hours)."}</Markdown>
 * </ChatMessage>
 *
 * @example
 * <ChatMessage title="Sam" images={[{ src: "/avatars/sam.png", alt: "Picture from Sam" }]} />
 */
export function ChatMessage({
  children,
  isOwn = false,
  title,
  detail,
  picture,
  images,
  sources,
  actions,
  className,
  ...props
}: ChatMessageProps) {
  const { sourcesLabel } = useStrings();
  return (
    <article
      aria-label={title}
      {...props}
      className={cx("ct-chat-message", className)}
      data-own={isOwn || undefined}
    >
      {(title || hasContent(detail) || picture) && (
        <header className="ct-chat-message__head">
          {picture}
          {title && <span className="ct-chat-message__title">{title}</span>}
          {hasContent(detail) && (
            <span className="ct-chat-message__detail">{detail}</span>
          )}
        </header>
      )}
      {hasContent(children) && <div className="ct-chat-message__body">{children}</div>}
      {images && images.length > 0 && (
        <div className="ct-chat-message__images">
          {images.map(({ src, alt }) => (
            <a key={src} href={src} target="_blank" rel="noreferrer">
              <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" />
            </a>
          ))}
        </div>
      )}
      {sources && sources.length > 0 && (
        <ol className="ct-chat-message__sources" aria-label={sourcesLabel}>
          {sources.map(({ title, href, detail }) => (
            <li key={href}>
              <Link href={href} target="_blank" rel="noreferrer" isQuiet>
                {title}
              </Link>
              {detail && <span className="ct-chat-message__detail">{detail}</span>}
            </li>
          ))}
        </ol>
      )}
      {actions && <div className="ct-chat-message__actions">{actions}</div>}
    </article>
  );
}
