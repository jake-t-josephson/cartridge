import type { Meta, StoryObj } from "@storybook/react";
import { parseDate } from "@internationalized/date";
import {
  Attachment,
  ChatInput,
  DatePicker,
  DateRangePicker,
  OneTimeCodeField,
  Questionnaire,
  SplitView,
  Stack,
  Text,
} from "@longplay/cartridge";

const meta: Meta = { title: "Agents" };
export default meta;
type Story = StoryObj;

const log = (what: unknown) => console.log(what);

export const Questions: Story = {
  render: () => (
    <Questionnaire
      aria-label="Before I plan the trip"
      questions={[
        {
          id: "pace",
          title: "How full should the days be?",
          description: "You can change it later.",
          isRequired: true,
          allowsOther: true,
          options: [
            { id: "calm", label: "Calm", description: "One thing a day" },
            { id: "full", label: "Full", description: "From breakfast to dinner" },
          ],
        },
        {
          id: "likes",
          title: "What do you like?",
          selectionMode: "multiple",
          options: [
            { id: "food", label: "Food" },
            { id: "art", label: "Art" },
          ],
        },
        { id: "avoid", title: "Anything to avoid?" },
      ]}
      onSubmit={log}
      onCancel={() => log("left")}
    />
  ),
};

export const Attachments: Story = {
  render: () => (
    <Stack orientation="horizontal" gap="sm" isWrapped>
      <Attachment title="tickets.pdf" detail="2 MB" href="#tickets" />
      <Attachment title="beach.jpg" isPending value={40} onRemove={() => log("stop")} />
      <Attachment title="notes.txt" isPending />
      <Attachment
        title="a film with a very long name from the summer.mov"
        errorMessage="Too big, 25 MB at most"
        onRetry={() => log("again")}
        onRemove={() => log("away")}
      />
    </Stack>
  ),
};

export const Codes: Story = {
  render: () => (
    <Stack>
      <OneTimeCodeField
        label="Code"
        description="We sent it to your email"
        onComplete={log}
      />
      <OneTimeCodeField label="Code" size="sm" defaultValue="123" />
      <OneTimeCodeField
        label="Code"
        size="lg"
        length={4}
        allowsLetters
        defaultValue="A1B2"
      />
      <OneTimeCodeField
        label="Code"
        value="123456"
        isInvalid
        errorMessage="That code is wrong"
      />
      <OneTimeCodeField label="Code" defaultValue="12" isDisabled />
    </Stack>
  ),
};

export const Split: Story = {
  render: () => (
    <Stack>
      <SplitView aria-label="Width of the page" defaultValue={60}>
        <Text>The page. Drag the line, or press it and use the arrow keys.</Text>
        <Text>Its notes</Text>
      </SplitView>
    </Stack>
  ),
};

export const CanBeEmpty: Story = {
  render: () => (
    <Stack>
      <DatePicker label="Due" allowsEmpty defaultValue={parseDate("2027-01-05")} />
      <DateRangePicker
        label="Trip"
        allowsEmpty
        defaultValue={{ start: parseDate("2027-01-05"), end: parseDate("2027-01-19") }}
      />
      <ChatInput
        aria-label="Message"
        allowsEmpty
        tags={<Text size="sm">photo.jpg</Text>}
        onSubmit={log}
      />
    </Stack>
  ),
};

export const OnePartOnAPhone: Story = {
  render: () => (
    <SplitView aria-label="Width of the list" phonePart="end">
      <Text>The list</Text>
      <Text>The open message</Text>
    </SplitView>
  ),
};
