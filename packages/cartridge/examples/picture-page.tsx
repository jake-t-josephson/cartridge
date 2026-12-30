import { useState } from "react";
import {
  Button,
  Card,
  GridList,
  GridListItem,
  Page,
  Stack,
  Tag,
  TagGroup,
  Text,
} from "@longplay/cartridge";
import { Play } from "lucide-react";

const COVER =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="teal"/><circle cx="150" cy="150" r="80" fill="white" opacity="0.4"/></svg>',
  );

const EPISODES = [
  {
    id: "3",
    title: "The long way home",
    date: "Yesterday",
    about:
      "Two friends walk from one end of the river to the other, and count the bridges.",
    minutes: 54,
    isPlayed: false,
  },
  {
    id: "2",
    title: "A map of every bakery",
    date: "Dec 20",
    about: "How a list on a fridge became a map that a whole town keeps up to date.",
    minutes: 38,
    isPlayed: true,
  },
];

/** One thing with a big picture, such as a podcast, an album or a place, and the list that belongs to it. */
export default function Podcast() {
  const [isOnlyNew, setIsOnlyNew] = useState(false);

  return (
    <Page
      title="Slow Rivers"
      description="Quiet stories about places, every other week."
      picture={COVER}
      width="standard"
      actions={
        <Button>
          <Play size={16} aria-hidden /> Play latest
        </Button>
      }
      toolbar={
        <TagGroup
          aria-label="Show"
          selectionMode="multiple"
          selectedKeys={isOnlyNew ? ["new"] : []}
          onSelectionChange={(keys) => setIsOnlyNew(keys === "all" || keys.size > 0)}
        >
          <Tag id="new">Unplayed</Tag>
        </TagGroup>
      }
    >
      <Card isPadded={false}>
        <GridList
          aria-label="Episodes"
          isDivided
          items={EPISODES.filter((episode) => !isOnlyNew || !episode.isPlayed)}
        >
          {(episode) => (
            <GridListItem textValue={episode.title}>
              <Stack gap="sm">
                <Stack gap="none">
                  <Text isStrong>{episode.title}</Text>
                  <Text size="sm" isMuted>
                    {episode.date}
                  </Text>
                </Stack>
                <Text size="sm" isMuted maxLines={2}>
                  {episode.about}
                </Text>
                <Stack orientation="horizontal" justify="end">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`${episode.minutes} min. Play ${episode.title}`}
                  >
                    <Play size={14} aria-hidden /> {episode.minutes} min
                  </Button>
                </Stack>
              </Stack>
            </GridListItem>
          )}
        </GridList>
      </Card>
    </Page>
  );
}
