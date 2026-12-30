import { useState } from "react";
import {
  Badge,
  Button,
  DiffList,
  Page,
  Section,
  Stack,
  ToggleButton,
  ToggleGroup,
  toastQueue,
} from "@longplay/cartridge";
import { DocumentDiff, fromMarkdown } from "@longplay/cartridge/editor";

const BEFORE = fromMarkdown(`# How we do budgets

Every category gets an amount at the start of the month.

## Who does what

| Job | Person |
| --- | --- |
| Check-in | Sam |
| Bills | Alex |

## Each week

- [ ] Review new transactions
- [ ] Pay what's due

> [!NOTE]
> Leftovers don't carry on.`);
const AFTER = fromMarkdown(`# How we do budgets

Every category gets an amount before the month starts.

## Who does what

| Job | Person |
| --- | --- |
| Check-in | Alex and Sam |
| Bills | Alex |

## Each week

- [ ] Review new transactions
- [ ] Move money from a category with some left
- [ ] Pay what's due

> [!NOTE]
> Leftovers carry on, except for groceries.`);
const FILES = [
  {
    title: "budgets/rollover.ts",
    before: `export const RESETS = [];

export function leftover(budget: number, spent: number) {
  return 0;
}`,
    after: `export const RESETS = ["groceries"];

export function leftover(category: string, budget: number, spent: number) {
  if (RESETS.includes(category)) return 0;
  return budget - spent;
}`,
  },
  {
    title: "budgets/rollover.sql",
    after: "select category, budget - spent as leftover\nfrom months;",
  },
];

/** A change waiting for a yes: what's different in a page, and in the files that go with it. */
export default function Review() {
  const [layout, setLayout] = useState<"unified" | "split">("unified");
  const [isAccepted, setAccepted] = useState(false);
  const accept = () => {
    setAccepted(true);
    toastQueue.add("Changes accepted", {
      actionLabel: "Undo",
      onAction: () => setAccepted(false),
    });
  };
  return (
    <Page
      title="Let leftovers carry on"
      description="Suggested by Sam"
      width="wide"
      actions={
        isAccepted ? (
          <Badge tone="success">Accepted</Badge>
        ) : (
          <Button onPress={accept}>Accept changes</Button>
        )
      }
    >
      <Section title="The page">
        <DocumentDiff aria-label="Changes to the page" before={BEFORE} after={AFTER} />
      </Section>
      <Section
        title="Files"
        actions={
          <ToggleGroup
            aria-label="Layout"
            size="sm"
            value={layout}
            onChange={(next) => setLayout(next === "split" ? "split" : "unified")}
          >
            <ToggleButton id="unified">One column</ToggleButton>
            <ToggleButton id="split">Side by side</ToggleButton>
          </ToggleGroup>
        }
      >
        <Stack>
          <DiffList files={FILES} layout={layout} />
        </Stack>
      </Section>
    </Page>
  );
}
