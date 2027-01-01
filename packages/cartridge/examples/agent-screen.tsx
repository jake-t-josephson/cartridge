import { useState } from "react";
import {
  ActionHistory,
  ApprovalList,
  type ApprovalRequest,
  EmptyState,
  FieldRows,
  Grid,
  LevelSelect,
  Page,
  type PastAction,
  Section,
  Stack,
  toastQueue,
} from "@longplay/cartridge";
import { chartParts } from "@longplay/cartridge/charts";
import { Screen, defineAction, screenParts } from "@longplay/cartridge/screen";

const PARTS = { ...screenParts, ...chartParts };
const CHORES: Record<string, string> = { plants: "Finish “Water the plants”" };
const ACTIONS = [
  defineAction({
    name: "finish_chore",
    title: "Finish chore",
    formatTitle: ({ chore }) => CHORES[chore],
    description: "Marks a chore as done today.",
    input: {
      type: "object",
      properties: { chore: { type: "string" } },
      required: ["chore"],
    },
    run: ({ chore }) => toastQueue.add(`Finished ${chore}`, { tone: "success" }),
  }),
];

const WRITTEN = {
  type: "Stack",
  props: { gap: "lg" },
  children: [
    {
      type: "Card",
      children: [
        {
          type: "Stat",
          props: {
            label: "Plants to water",
            value: "4",
            description: "Last done on Monday",
          },
        },
        { type: "Button", props: { action: "finish_chore", input: { chore: "plants" } } },
      ],
    },
    {
      type: "Section",
      props: { title: "Chores this week" },
      children: [
        {
          type: "BarList",
          props: {
            "aria-label": "Chores done this week",
            data: [
              { label: "Alex", value: 5 },
              { label: "Sam", value: 3 },
            ],
          },
        },
      ],
    },
  ],
};

const WAITING: ApprovalRequest[] = [
  {
    id: "1",
    title: "Finish “Take out the trash”",
    detail: "Claude",
    description: "You wrote that you did it this morning.",
  },
  { id: "2", title: "Move “Renew passport” to Friday", detail: "Claude" },
  {
    id: "3",
    title: "Delete the list “Lake trip”",
    detail: "Claude",
    description: "The trip was in June.",
    tone: "danger",
  },
];

/** An app shared with an agent: a screen it wrote, what waits for a yes, what it did, and how much it may do. */
export default function AgentScreen() {
  const [waiting, setWaiting] = useState(WAITING);
  const [done, setDone] = useState<PastAction[]>([
    {
      id: "0",
      title: "Add “Dentist” on Thursday",
      detail: "9:20 AM",
      description: "Claude",
      status: "done",
    },
  ]);
  const answer = (ids: string[], isYes: boolean) => {
    const answered = waiting
      .filter(({ id }) => ids.includes(id))
      .map(({ id, title, tone }): PastAction => {
        return { id, title, tone, detail: "Just now", status: isYes ? "done" : "denied" };
      });
    setWaiting(waiting.filter(({ id }) => !ids.includes(id)));
    setDone([...answered, ...done]);
  };
  return (
    <Page title="Claude" description="What it made, what it asks and what it did">
      <Grid columns="main-side" gap="lg">
        <Stack gap="lg">
          <Section title="Waiting for you">
            {waiting.length > 0 ? (
              <ApprovalList
                aria-label="Waiting for you"
                items={waiting}
                onApprove={(ids) => {
                  answer(ids, true);
                }}
                onDeny={(ids) => {
                  answer(ids, false);
                }}
              />
            ) : (
              <EmptyState title="Nothing is waiting" />
            )}
          </Section>
          <Section title="Done lately">
            <ActionHistory
              aria-label="Done lately"
              items={done}
              onUndo={(id) => {
                setDone(
                  done.map((one) => (one.id === id ? { ...one, status: "undone" } : one)),
                );
              }}
            />
          </Section>
          <Section title="What it may do">
            <FieldRows>
              <LevelSelect label="Finish a chore" defaultValue="alone" />
              <LevelSelect label="Move a task" defaultValue="ask" />
              <LevelSelect label="Delete a list" tone="danger" />
            </FieldRows>
          </Section>
        </Stack>
        <Screen value={WRITTEN} parts={PARTS} actions={ACTIONS} />
      </Grid>
    </Page>
  );
}
