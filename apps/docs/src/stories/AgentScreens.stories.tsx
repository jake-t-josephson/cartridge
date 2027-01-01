import type { Meta, StoryObj } from "@storybook/react";
import { ApprovalList, Diff } from "@longplay/cartridge";
import { chartParts } from "@longplay/cartridge/charts";
import { Screen, screenParts } from "@longplay/cartridge/screen";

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
