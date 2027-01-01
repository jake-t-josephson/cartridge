import { Alert } from "../alert/alert";
import { ArrowUp, Square } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import { TextArea, TextField } from "react-aria-components";
import { useStrings } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { useIsPhone } from "../../utils/use-is-phone";
import { Button } from "../button";

export interface ChatInputProps extends Omit<
  ComponentProps<"form">,
  "children" | "defaultValue" | "onChange" | "onSubmit"
> {
  /** What it's for, such as "Message Claude". For screen readers. */
  "aria-label": string;
  /** What is typed */
  value?: string;
  /** What is typed at first */
  defaultValue?: string;
  /** Runs on every key, with the text */
  onChange?: (value: string) => void;
  /** Sends the text, without spaces around it. The field empties, and gets the text back if this fails, before anything typed since. */
  onSubmit: (value: string) => void | Promise<unknown>;
  /** While an answer is being written. People can type on, but not send. */
  isPending?: boolean;
  /** Sends without text too, such as once a file is added. `onSubmit` then gets an empty text. */
  allowsEmpty?: boolean;
  /** Stops the answer. Shows a stop button while `isPending`. */
  onStop?: () => void;
  /** Buttons at the start, such as a `FileButton` or a `Select` for the model */
  actions?: ReactNode;
  /** Things to ask, above the field. Pressing one sends it. Give two to four, and change them after each answer. */
  suggestions?: readonly string[];
  /** Above the text, such as the files someone added in a `TagGroup` */
  tags?: ReactNode;
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
  /** Can't be used */
  isDisabled?: boolean;
}

/**
 * Where people type in a `Chat`. It grows with the text. Enter sends and Shift+Enter starts a new
 * line; on a phone Enter starts a new line and the button sends.
 *
 * @example
 * <ChatInput
 *   aria-label="Message Claude"
 *   placeholder="Ask about your money"
 *   onSubmit={(text) => console.log(text)}
 * />
 *
 * @example
 * <ChatInput
 *   aria-label="Message Claude"
 *   suggestions={["What's due this week?", "Did I spend more on food?"]}
 *   onSubmit={(text) => console.log(text)}
 * />
 */
export function ChatInput({
  "aria-label": label,
  value,
  defaultValue = "",
  onChange,
  onSubmit,
  isPending = false,
  allowsEmpty = false,
  onStop,
  actions,
  tags,
  suggestions,
  placeholder,
  isDisabled = false,
  className,
  ...props
}: ChatInputProps) {
  const strings = useStrings();
  const isPhone = useIsPhone();
  const [own, setOwn] = useState(defaultValue);
  const text = value ?? own;
  const [hasFailed, setFailed] = useState(false);
  const latest = useRef(text);
  latest.current = text;
  const change = (next: string) => {
    latest.current = next;
    setOwn(next);
    onChange?.(next);
  };
  const canSend = (allowsEmpty || text.trim() !== "") && !isPending && !isDisabled;

  const send = async (sent: string) => {
    setFailed(false);
    try {
      await onSubmit(sent.trim());
    } catch (error) {
      setFailed(true);
      reportError(error);
      const since = latest.current;
      if (since !== sent) change(since === "" ? sent : `${sent}\n${since}`);
    }
  };
  const sendTyped = () => {
    if (!canSend) return;
    change("");
    void send(text);
  };

  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const isComposing = event.nativeEvent.isComposing || event.keyCode === 229;
    if (event.key !== "Enter" || event.shiftKey || event.altKey || isComposing) return;
    if (isPhone && !event.metaKey && !event.ctrlKey) return;
    event.preventDefault();
    if (canSend) event.currentTarget.form?.requestSubmit();
  };

  return (
    <form
      {...props}
      className={cx("ct-chat-input", className)}
      data-disabled={isDisabled || undefined}
      onSubmit={(event) => {
        event.preventDefault();
        sendTyped();
      }}
    >
      {hasFailed && <Alert tone="danger">{strings.actionFailed}</Alert>}
      {suggestions && suggestions.length > 0 && !isPending && (
        <div
          role="group"
          aria-label={strings.suggestionsLabel}
          className="ct-chat-input__suggestions"
        >
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              size="sm"
              variant="outline"
              isDisabled={isDisabled}
              onPress={(event) => {
                if (event.pointerType === "keyboard" || event.pointerType === "virtual")
                  event.target.closest("form")?.querySelector("textarea")?.focus();
                void send(suggestion);
              }}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      )}
      {tags && <div className="ct-chat-input__tags">{tags}</div>}
      <TextField
        className="ct-chat-input__field"
        aria-label={label}
        value={text}
        onChange={change}
        isDisabled={isDisabled}
      >
        <TextArea
          className="ct-chat-input__text"
          rows={1}
          placeholder={placeholder}
          enterKeyHint={isPhone ? "enter" : "send"}
          onKeyDown={sendOnEnter}
        />
      </TextField>
      <div className="ct-chat-input__bar">
        <div className="ct-chat-input__actions">{actions}</div>
        {isPending && onStop ? (
          <Button
            isIconOnly
            size="sm"
            variant="outline"
            aria-label={strings.stopLabel}
            isDisabled={isDisabled}
            onPress={onStop}
          >
            <Square size={14} aria-hidden="true" />
          </Button>
        ) : (
          <Button
            isIconOnly
            type="submit"
            size="sm"
            aria-label={strings.sendLabel}
            isDisabled={!canSend}
          >
            <ArrowUp size={16} aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  );
}
