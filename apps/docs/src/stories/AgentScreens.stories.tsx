import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState } from "react";
import {
  ActionHistory,
  ApprovalList,
  Diff,
  FieldRows,
  LevelSelect,
} from "@longplay/cartridge";
import { chartParts } from "@longplay/cartridge/charts";
import { Screen, readScreen, screenParts } from "@longplay/cartridge/screen";

const meta: Meta = { title: "Agent screens" };
export default meta;
type Story = StoryObj;

const log = (ids: string[]) => {
  console.log(ids);
};

export const Waiting: Story = {
  render: () => (
    <ApprovalList
      aria-label="Waiting for you"
      onApprove={log}
      onDeny={log}
      items={[
        {
          id: "1",
          title: "Finish “Water the plants”",
          detail: "Claude",
          description: "You said you did it this morning.",
        },
        {
          id: "2",
          title: "Change the greeting",
          detail: "Claude",
          children: <Diff title="greet.ts" before={'"Hello"'} after={'"Hi"'} />,
        },
        { id: "3", title: "Delete the list “Trip”", detail: "Claude", tone: "danger" },
      ]}
    />
  ),
};

export const Done: Story = {
  render: () => (
    <ActionHistory
      aria-label="Done lately"
      onUndo={(id) => {
        console.log(id);
      }}
      items={[
        {
          id: "1",
          title: "Finish “Water the plants”",
          detail: "9:20 AM",
          description: "Claude",
          status: "done",
        },
        { id: "2", title: "Move “Renew passport” to Friday", status: "denied" },
        {
          id: "3",
          title: "Call Sam",
          description: "There is no number for Sam",
          status: "failed",
        },
        { id: "4", title: "Add “Dentist” on Thursday", status: "undone" },
        {
          id: "5",
          title: "Send the invoice",
          detail: "Yesterday",
          status: "done",
          tone: "danger",
        },
      ]}
    />
  ),
};

export const Levels: Story = {
  render: () => (
    <FieldRows>
      <LevelSelect label="Finish a chore" defaultValue="ask" />
      <LevelSelect label="Add an event" defaultValue="alone" />
      <LevelSelect label="Delete a list" tone="danger" />
    </FieldRows>
  ),
};

const TEXT = JSON.stringify({
  type: "Section",
  props: { title: "Your trip" },
  children: [
    { type: "Text", children: "You leave on Friday at noon, and two things are open." },
    { type: "Meter", props: { label: "Packed", value: 72 } },
    {
      type: "GridList",
      props: {
        "aria-label": "Open",
        items: [{ title: "Renew passport" }, { title: "Book the train" }],
      },
    },
  ],
});

function Writing() {
  const [end, setEnd] = useState(0);
  const isPending = end < TEXT.length;
  useEffect(() => {
    if (!isPending) return;
    const timer = setTimeout(() => {
      setEnd(end + 4);
    }, 40);
    return () => {
      clearTimeout(timer);
    };
  }, [end, isPending]);
  return (
    <Screen
      parts={screenParts}
      value={readScreen(TEXT.slice(0, end))}
      isPending={isPending}
    />
  );
}

export const BeingWritten: Story = { render: () => <Writing /> };

export const Written: Story = {
  render: () => (
    <Screen
      parts={{ ...screenParts, ...chartParts }}
      value={{
        type: "Stack",
        props: { gap: "lg" },
        children: [
          { type: "Alert", props: { tone: "warning" }, children: "Two bills are due." },
          {
            type: "Card",
            children: [
              {
                type: "Grid",
                props: { columns: 2 },
                children: [
                  { type: "Stat", props: { label: "Left to spend", value: "$245" } },
                  { type: "Meter", props: { label: "Groceries", value: 72 } },
                ],
              },
            ],
          },
          {
            type: "Section",
            props: { title: "Coming up" },
            children: [
              {
                type: "GridList",
                props: {
                  "aria-label": "Coming up",
                  items: [
                    {
                      title: "Dentist",
                      description: "Thursday",
                      detail: "12 PM",
                      href: "/",
                    },
                    { title: "Lake house", description: "Friday to Sunday" },
                  ],
                },
              },
            ],
          },
          {
            type: "BarChart",
            props: {
              "aria-label": "Miles by month",
              data: [
                { label: "Oct", value: 31 },
                { label: "Nov", value: 42 },
                { label: "Dec", value: 38 },
              ],
            },
          },
        ],
      }}
    />
  ),
};

export const Mistake: Story = {
  render: () => <Screen parts={screenParts} value={{ type: "Nope" }} />,
};
