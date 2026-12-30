import { useEffect, useRef, useState } from "react";
import {
  Button,
  Chat,
  ChatInput,
  ChatMessage,
  ChatStep,
  EmptyState,
  Markdown,
  Page,
} from "@longplay/cartridge";
import { DocumentDiff, fromMarkdown } from "@longplay/cartridge/editor";

type Entry =
  | { id: number; from: "me" | "agent"; text: string }
  | { id: number; from: "step"; answer?: "yes" | "no" };

const BEFORE = fromMarkdown(
  "# Packing\n\nWe leave on Friday.\n\n- [x] Passports\n- [ ] Sun cream",
);
const AFTER = fromMarkdown(
  "# Packing\n\nWe leave on Friday at 7:40.\n\n- [x] Passports\n- [ ] Sun cream\n- [ ] Rain jackets",
);
const REPLY = `It will **rain on Saturday**, so I'd add rain jackets.

| Day | Weather |
| --- | --- |
| Friday | Sunny, 24° |
| Saturday | Rain, 17° |

I can change your page. Have a look at what I'd do:`;

const SPEED = 18;
const START: Entry[] = [];
let lastId = 0;
const nextId = () => ++lastId;

/** A conversation with an agent: its answer appears as it's written, and it asks before it changes a page. */
export default function AgentChat() {
  const [entries, setEntries] = useState(START);
  const [reply, setReply] = useState<string>();
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const add = (entry: Entry) => setEntries((old) => [...old, entry]);
  const finish = (text: string, isDone: boolean) => {
    clearInterval(timer.current);
    setReply(undefined);
    if (text) add({ id: nextId(), from: "agent", text });
    if (isDone) add({ id: nextId(), from: "step" });
  };
  const ask = (text: string) => {
    add({ id: nextId(), from: "me", text });
    setReply("");
    let shown = 0;
    timer.current = setInterval(() => {
      shown += 6;
      if (shown >= REPLY.length) finish(REPLY, true);
      else setReply(REPLY.slice(0, shown));
    }, SPEED);
  };
  const answer = (id: number, choice: "yes" | "no") =>
    setEntries((old) =>
      old.map((entry) =>
        entry.id === id && entry.from === "step" ? { ...entry, answer: choice } : entry,
      ),
    );

  return (
    <Page title="Ask Claude" width="reading">
      <Chat
        aria-label="Claude"
        maxHeight="60dvh"
        isPending={reply === ""}
        footer={
          <ChatInput
            aria-label="Message Claude"
            placeholder="Ask about your trip"
            isPending={reply !== undefined}
            onSubmit={ask}
            onStop={() => finish(reply ?? "", false)}
          />
        }
      >
        {entries.length === 0 && (
          <EmptyState
            title="What would you like to know?"
            actions={
              <Button
                variant="outline"
                onPress={() => ask("Are we packed for the trip?")}
              >
                Are we packed for the trip?
              </Button>
            }
          />
        )}
        {entries.map((entry) =>
          entry.from === "step" ? (
            <ChatStep
              key={`${entry.id}-${entry.answer}`}
              title={
                entry.answer === "yes"
                  ? "Changed the page Packing"
                  : entry.answer === "no"
                    ? "Left the page Packing as it was"
                    : "Change the page Packing?"
              }
              onApprove={entry.answer ? undefined : () => answer(entry.id, "yes")}
              onDeny={entry.answer ? undefined : () => answer(entry.id, "no")}
            >
              <DocumentDiff
                aria-label="What would change"
                before={BEFORE}
                after={AFTER}
              />
            </ChatStep>
          ) : (
            <ChatMessage
              key={entry.id}
              isOwn={entry.from === "me"}
              title={entry.from === "me" ? undefined : "Claude"}
            >
              {entry.from === "me" ? entry.text : <Markdown>{entry.text}</Markdown>}
            </ChatMessage>
          ),
        )}
        {reply && (
          <ChatMessage title="Claude">
            <Markdown>{reply}</Markdown>
          </ChatMessage>
        )}
      </Chat>
    </Page>
  );
}
