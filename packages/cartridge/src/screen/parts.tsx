import { Alert } from "../components/alert";
import { Badge } from "../components/badge";
import { Card } from "../components/card";
import { DescriptionList } from "../components/description-list";
import { EmptyState } from "../components/empty-state";
import { Grid } from "../components/grid";
import { GridList, GridListItem } from "../components/grid-list";
import { Link } from "../components/link";
import { Markdown } from "../components/markdown";
import { Meter } from "../components/meter";
import { Section } from "../components/section";
import { Stack } from "../components/stack";
import { Stat } from "../components/stat";
import { Text } from "../components/text";
import { type ScreenParts, definePart } from "./part";

const words = { type: "string", maxLength: 300 } as const;
const isOn = { type: "boolean" } as const;
const tone = {
  type: "string",
  enum: ["neutral", "info", "success", "warning", "danger"],
  description: "What it means. Say it in words too",
} as const;
const gap = { type: "string", enum: ["none", "xs", "sm", "md", "lg", "xl"] } as const;
const isSensitive = {
  type: "boolean",
  description: "True for amounts of money, so they can be hidden",
} as const;
const heading = {
  title: { ...words, minLength: 1 },
  description: { ...words, description: "A line under the title" },
} as const;

/**
 * The parts of Cartridge an agent can build a screen from: layout, words, numbers, facts and
 * lists. Spread them beside your own. For charts, add `chartParts` from
 * `@longplay/cartridge/charts`.
 */
export const screenParts: ScreenParts = {
  Stack: definePart({
    description: "Things under each other, or in a row.",
    props: {
      type: "object",
      properties: {
        orientation: { type: "string", enum: ["vertical", "horizontal"] },
        gap,
        isWrapped: { ...isOn, description: "Lets a row continue on the next line" },
      },
    },
    content: "parts",
    render: (props, children) => <Stack {...props}>{children}</Stack>,
  }),
  Grid: definePart({
    description: "Things side by side in equal columns. Fewer on a phone.",
    props: {
      type: "object",
      properties: { columns: { type: "integer", minimum: 2, maximum: 4 }, gap },
    },
    content: "parts",
    render: ({ columns, gap }, children) => (
      <Grid columns={columns as 2 | 3 | 4 | undefined} gap={gap}>
        {children}
      </Grid>
    ),
  }),
  Section: definePart({
    description: "A titled part of the page, without a box. Use this for most things.",
    props: { type: "object", properties: heading, required: ["title"] },
    content: "parts",
    render: (props, children) => (
      <Section {...props}>
        <Stack>{children}</Stack>
      </Section>
    ),
  }),
  Card: definePart({
    description: "A box, only for the one or two things that should stand out.",
    props: { type: "object", properties: heading },
    content: "parts",
    render: (props, children) => (
      <Card {...props}>
        <Stack>{children}</Stack>
      </Card>
    ),
  }),
  Text: definePart({
    description: "A short paragraph.",
    props: {
      type: "object",
      properties: {
        size: { type: "string", enum: ["sm", "md", "lg"] },
        tone,
        isStrong: isOn,
        isMuted: isOn,
        isSensitive,
      },
    },
    content: "words",
    render: (props, children) => <Text {...props}>{children}</Text>,
  }),
  Markdown: definePart({
    description: "Longer text with lists, links or a table, as Markdown.",
    content: "words",
    render: (_, children) => (
      <Markdown>{typeof children === "string" ? children : ""}</Markdown>
    ),
  }),
  Stat: definePart({
    description: "One headline number. Put several in a Grid.",
    props: {
      type: "object",
      properties: {
        label: { ...words, minLength: 1 },
        value: { ...words, minLength: 1, description: 'Written out, such as "$8,210"' },
        description: words,
        delta: { ...words, description: 'How it changed, such as "12% this month"' },
        direction: { type: "string", enum: ["up", "down", "flat"] },
        tone,
        isSensitive,
      },
      required: ["label", "value"],
    },
    render: (props) => <Stat {...props} />,
  }),
  Meter: definePart({
    description: "How full something is, such as a budget or a goal.",
    props: {
      type: "object",
      properties: {
        label: { ...words, minLength: 1 },
        value: { type: "number", minimum: 0 },
        maxValue: { type: "number", minimum: 1, description: "100 if you leave it out" },
        valueLabel: { ...words, description: 'The level in words, such as "3 of 5"' },
        tone,
        isSensitive,
      },
      required: ["label", "value"],
    },
    render: (props) => <Meter {...props} />,
  }),
  DescriptionList: definePart({
    description: "Facts about one thing, each with a label.",
    props: {
      type: "object",
      properties: {
        items: {
          type: "array",
          minItems: 1,
          maxItems: 30,
          items: {
            type: "object",
            properties: { label: { ...words, minLength: 1 }, value: words },
            required: ["label", "value"],
          },
        },
      },
      required: ["items"],
    },
    render: ({ items }) => <DescriptionList items={items} />,
  }),
  GridList: definePart({
    description: "Rows of things. With href, a row opens its page.",
    props: {
      type: "object",
      properties: {
        "aria-label": { ...words, minLength: 1, description: "What the list is" },
        items: {
          type: "array",
          minItems: 1,
          maxItems: 50,
          items: {
            type: "object",
            properties: {
              title: { ...words, minLength: 1 },
              description: words,
              detail: { ...words, description: "A short value on the right" },
              href: { type: "string", format: "path" },
            },
            required: ["title"],
          },
        },
      },
      required: ["aria-label", "items"],
    },
    render: ({ items, ...props }) => (
      <GridList isDivided {...props}>
        {items.map(({ title, description, detail, href }, i) => (
          <GridListItem key={i} id={String(i)} textValue={title} href={href}>
            <Stack orientation="horizontal" align="center" isGrowing>
              <Stack gap="none" isGrowing>
                <Text isStrong>{title}</Text>
                {description && (
                  <Text size="sm" isMuted>
                    {description}
                  </Text>
                )}
              </Stack>
              {detail && <Text isNumeric>{detail}</Text>}
            </Stack>
          </GridListItem>
        ))}
      </GridList>
    ),
  }),
  Badge: definePart({
    description: "A status in one or two words.",
    props: { type: "object", properties: { tone } },
    content: "words",
    render: (props, children) => <Badge {...props}>{children}</Badge>,
  }),
  Alert: definePart({
    description: "A message people shouldn't miss. At most one on a screen.",
    props: { type: "object", properties: { tone, title: words } },
    content: "words",
    render: (props, children) => <Alert {...props}>{children}</Alert>,
  }),
  EmptyState: definePart({
    description: "Says that there is nothing to show, and why.",
    props: { type: "object", properties: heading, required: ["title"] },
    render: (props) => <EmptyState {...props} />,
  }),
  Link: definePart({
    description: "A link to another page of this app.",
    props: {
      type: "object",
      properties: { href: { type: "string", format: "path" } },
      required: ["href"],
    },
    content: "words",
    render: ({ href }, children) => <Link href={href}>{children}</Link>,
  }),
};
