import { ArrowDown } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { StringsContext } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { Button } from "../button";

export interface ChatProps extends ComponentProps<"div"> {
  /** Who or what it is with, such as "Claude". For screen readers. */
  "aria-label": string;
  /** The messages, oldest first: `ChatMessage` and `ChatStep` */
  children?: ReactNode;
  /** Stays under the messages, usually a `ChatInput` */
  footer?: ReactNode;
  /** Shows that an answer is on its way */
  isPending?: boolean;
  /** The messages scroll when they are taller than this */
  maxHeight?: string | number;
}

const NEAR = 48;

/**
 * A conversation with a person or an agent. It follows new messages, unless someone scrolled up
 * to read; then a button goes back to the newest.
 *
 * @example
 * <Chat aria-label="Claude" footer={<ChatInput aria-label="Message" onSubmit={(text) => console.log(text)} />}>
 *   <ChatMessage isOwn>What's due this week?</ChatMessage>
 *   <ChatStep title="Looked at your bills" detail="3 found" />
 *   <ChatMessage title="Claude">Rent, City Water and Netflix.</ChatMessage>
 * </Chat>
 */
export function Chat({
  "aria-label": label,
  children,
  footer,
  isPending = false,
  maxHeight = "70dvh",
  className,
  onSubmit,
  ...props
}: ChatProps) {
  const strings = useContext(StringsContext);
  const log = useRef<HTMLDivElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const isFollowing = useRef(true);
  const lastTop = useRef(0);
  const [isBehind, setBehind] = useState(false);

  const goToNewest = () => {
    const box = log.current;
    isFollowing.current = true;
    setBehind(false);
    if (box) box.scrollTop = box.scrollHeight;
  };

  useEffect(() => {
    const box = log.current;
    if (!box || !messages.current) return;
    const follow = () => {
      if (isFollowing.current) box.scrollTop = box.scrollHeight;
      else setBehind(box.scrollHeight - box.scrollTop - box.clientHeight > NEAR);
    };
    follow();
    const watcher = new ResizeObserver(follow);
    watcher.observe(messages.current);
    watcher.observe(box);
    return () => watcher.disconnect();
  }, []);

  return (
    <div
      {...props}
      className={cx("ct-chat", className)}
      onSubmit={(event) => {
        goToNewest();
        onSubmit?.(event);
      }}
    >
      <div className="ct-chat__view">
        <div
          ref={log}
          className="ct-chat__log"
          role="log"
          aria-label={label}
          aria-busy={isPending}
          tabIndex={0}
          style={{ maxHeight }}
          onScroll={({ currentTarget: box }) => {
            const isBelow = box.scrollTop >= lastTop.current;
            lastTop.current = box.scrollTop;
            if (isFollowing.current && isBelow) return;
            const isNear = box.scrollHeight - box.scrollTop - box.clientHeight <= NEAR;
            isFollowing.current = isNear;
            setBehind(!isNear);
          }}
        >
          <div ref={messages} className="ct-chat__messages">
            {children}
            {isPending && (
              <div
                className="ct-chat__pending"
                role="img"
                aria-label={strings.answeringLabel}
              >
                <span />
                <span />
                <span />
              </div>
            )}
          </div>
        </div>
        {isBehind && (
          <div className="ct-chat__newest">
            <Button
              isIconOnly
              size="sm"
              variant="outline"
              aria-label={strings.newestLabel}
              onPress={goToNewest}
            >
              <ArrowDown size={16} aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
      {footer}
    </div>
  );
}
