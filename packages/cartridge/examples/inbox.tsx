import { useState, useSyncExternalStore } from "react";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  GridList,
  GridListItem,
  Page,
  SearchField,
  Section,
  SplitView,
  Stack,
  Text,
} from "@longplay/cartridge";
import { Archive, ArrowLeft } from "lucide-react";

const PEOPLE = ["Alex Moss", "Casey Lin", "Drew Park", "Jordan Bell", "Morgan Ray"];
const SUBJECTS = ["Saturday's plan", "The garden fence", "Photos from the lake"];
const START = Array.from({ length: 15 }, (_, i) => ({
  id: String(i + 1),
  from: PEOPLE[i % PEOPLE.length]!,
  subject: SUBJECTS[i % SUBJECTS.length]!,
  date: `Jan ${20 - i}`,
  isUnread: i < 3,
  body: "Hello,\n\nHere is what we talked about. Tell me if the day still works for you.\n\nSee you soon.",
}));

const phone = () => window.matchMedia?.("(max-width: 767px)");

function useIsPhone() {
  return useSyncExternalStore(
    (onChange) => {
      const media = phone();
      media?.addEventListener("change", onChange);
      return () => media?.removeEventListener("change", onChange);
    },
    () => phone()?.matches ?? false,
    () => false,
  );
}

/** Mail as tall as the screen: the list and the open message scroll by themselves. A phone shows one at a time. */
export default function Inbox() {
  const [messages, setMessages] = useState(START);
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const isPhone = useIsPhone();

  const open = messages.find(({ id }) => id === openId);
  const words = search.trim().toLowerCase();
  const found = messages.filter(({ from, subject }) =>
    `${from} ${subject}`.toLowerCase().includes(words),
  );

  function read(id: string) {
    setOpenId(id);
    setMessages((all) =>
      all.map((message) =>
        message.id === id ? { ...message, isUnread: false } : message,
      ),
    );
  }

  const list = (
    <GridList
      aria-label="Messages"
      isDivided
      items={found}
      dependencies={[openId]}
      onAction={(id) => read(String(id))}
      renderEmptyState={() => <EmptyState title="No messages found" />}
    >
      {(message) => (
        <GridListItem
          textValue={`${message.from}, ${message.subject}`}
          isCurrent={message.id === openId}
        >
          <Stack orientation="horizontal" align="center">
            <Avatar fallback={message.from} alt="" />
            <Stack gap="none" isGrowing>
              <Text isStrong={message.isUnread} isTruncated>
                {message.from}
              </Text>
              <Text size="sm" isMuted isTruncated>
                {message.subject}
              </Text>
            </Stack>
            {message.isUnread && (
              <Badge size="sm" tone="info">
                New
              </Badge>
            )}
            <Text size="sm" isMuted>
              {message.date}
            </Text>
          </Stack>
        </GridListItem>
      )}
    </GridList>
  );

  const detail = open ? (
    <Section
      title={open.subject}
      description={`${open.from}, ${open.date}`}
      actions={
        <Button
          size="sm"
          variant="outline"
          onPress={() => {
            setMessages((all) => all.filter(({ id }) => id !== open.id));
            setOpenId(null);
          }}
        >
          <Archive size={16} aria-hidden />
          Archive
        </Button>
      }
    >
      <Text isMultiline>{open.body}</Text>
    </Section>
  ) : (
    <EmptyState title="Nothing open" description="Pick a message to read it here." />
  );

  return (
    <Page
      title="Inbox"
      width="full"
      toolbar={
        isPhone && open ? (
          <Button variant="ghost" onPress={() => setOpenId(null)}>
            <ArrowLeft size={16} aria-hidden />
            Inbox
          </Button>
        ) : (
          <SearchField
            aria-label="Search messages"
            placeholder="Search messages"
            value={search}
            onChange={setSearch}
          />
        )
      }
    >
      {isPhone ? (
        open ? (
          detail
        ) : (
          list
        )
      ) : (
        <SplitView aria-label="Width of the list" defaultValue={36}>
          {list}
          {detail}
        </SplitView>
      )}
    </Page>
  );
}
