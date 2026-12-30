import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface ChatMessageProps extends Omit<ComponentProps<"article">, "title"> {
  /** What it says. For an agent's reply, a `Markdown`. */
  children: ReactNode;
  /** Written by the person looking at it: on the right, in a bubble */
  isOwn?: boolean;
  /** Who wrote it */
  title?: string;
  /** On the right of the title, such as the time */
  detail?: ReactNode;
  /** Beside the title, such as an `Avatar` */
  picture?: ReactNode;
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
 */
export function ChatMessage({
  children,
  isOwn = false,
  title,
  detail,
  picture,
  actions,
  className,
  ...props
}: ChatMessageProps) {
  return (
    <article
      aria-label={title}
      {...props}
      className={cx("ct-chat-message", className)}
      data-own={isOwn || undefined}
    >
      {(title || detail || picture) && (
        <header className="ct-chat-message__head">
          {picture}
          {title && <span className="ct-chat-message__title">{title}</span>}
          {detail && <span className="ct-chat-message__detail">{detail}</span>}
        </header>
      )}
      <div className="ct-chat-message__body">{children}</div>
      {actions && <div className="ct-chat-message__actions">{actions}</div>}
    </article>
  );
}
