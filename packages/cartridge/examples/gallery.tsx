import { useState } from "react";
import {
  Button,
  EmptyState,
  GridList,
  GridListItem,
  Page,
  Preview,
  SearchField,
  Section,
  Stack,
  Switch,
  Text,
} from "@longplay/cartridge";

const PARTS = [
  {
    id: "button",
    title: "Button",
    detail: "Runs an action",
    look: <Button>Save</Button>,
  },
  {
    id: "switch",
    title: "Switch",
    detail: "On or off",
    look: <Switch>Remind me</Switch>,
  },
  {
    id: "search",
    title: "Search field",
    detail: "Finds something in a list",
    look: <SearchField aria-label="Search" placeholder="Search" />,
  },
];

/** Things to look through as small live pictures, with one opened to try and its code to copy. */
export default function Gallery() {
  const [search, setSearch] = useState("");
  const [isDisabled, setIsDisabled] = useState(false);
  const found = PARTS.filter(({ title }) =>
    title.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <Page
      title="Components"
      width="full"
      toolbar={
        <SearchField
          aria-label="Search components"
          placeholder="Search"
          value={search}
          onChange={setSearch}
        />
      }
    >
      <GridList
        aria-label="Components"
        layout="cards"
        items={found}
        renderEmptyState={() => <EmptyState title={`Nothing matches “${search}”`} />}
      >
        {(part) => (
          <GridListItem textValue={part.title} onAction={() => {}}>
            <Stack gap="sm">
              <Preview size="sm">{part.look}</Preview>
              <Stack gap="none">
                <Text isStrong>{part.title}</Text>
                <Text size="sm" isMuted>
                  {part.detail}
                </Text>
              </Stack>
            </Stack>
          </GridListItem>
        )}
      </GridList>
      <Section title="Button">
        <Preview
          variant="outline"
          toolbar={
            <Switch isSelected={isDisabled} onChange={setIsDisabled}>
              Disabled
            </Switch>
          }
          code={`<Button${isDisabled ? " isDisabled" : ""}>Save</Button>`}
        >
          <Button isDisabled={isDisabled}>Save</Button>
        </Preview>
      </Section>
    </Page>
  );
}
