import { useState } from "react";
import {
  ApprovalList,
  type ApprovalRequest,
  Button,
  EmptyState,
  FieldRows,
  GridList,
  GridListItem,
  Grid,
  ListBoxItem,
  Page,
  Section,
  Select,
  Stack,
  Text,
  toastQueue,
} from "@longplay/cartridge";
import { chartParts } from "@longplay/cartridge/charts";
import { Screen, defineAction, screenParts } from "@longplay/cartridge/screen";

const PARTS = { ...screenParts, ...chartParts };
const ACTIONS = [
  defineAction({
    name: "finish_chore",
    title: "Finish chore",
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
  const [done, setDone] = useState([{ id: "0", title: "Added “Dentist” to Thursday" }]);
  const answer = (ids: string[], isYes: boolean) => {
    const answered = waiting.filter(({ id }) => ids.includes(id));
    setWaiting(waiting.filter(({ id }) => !ids.includes(id)));
    if (isYes) setDone([...answered.map(({ id, title }) => ({ id, title })), ...done]);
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
          <Section title="Done">
            <GridList aria-label="Done" isDivided items={done}>
              {({ id, title }) => (
                <GridListItem textValue={title}>
                  <Stack
                    orientation="horizontal"
                    align="center"
                    justify="between"
                    isGrowing
                  >
                    <Text>{title}</Text>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Undo: ${title}`}
                      onPress={() => {
                        setDone(done.filter((one) => one.id !== id));
                      }}
                    >
                      Undo
                    </Button>
                  </Stack>
                </GridListItem>
              )}
            </GridList>
          </Section>
          <Section title="What it may do">
            <FieldRows>
              {["Finish a chore", "Move a task"].map((label) => (
                <Select key={label} label={label} defaultValue="ask">
                  <ListBoxItem id="never">Never</ListBoxItem>
                  <ListBoxItem id="ask">Ask first</ListBoxItem>
                  <ListBoxItem id="alone">By itself</ListBoxItem>
                </Select>
              ))}
            </FieldRows>
          </Section>
        </Stack>
        <Screen value={WRITTEN} parts={PARTS} actions={ACTIONS} />
      </Grid>
    </Page>
  );
}
