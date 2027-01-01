import {
  Badge,
  Button,
  Card,
  Disclosure,
  DisclosureGroup,
  Grid,
  Link,
  Page,
  Section,
  Separator,
  Stack,
  Stat,
  Text,
} from "@longplay/cartridge";
import { BarList } from "@longplay/cartridge/charts";

const REASONS = [
  {
    title: "Everyone sees the same list",
    text: "Chores, bills and plans are in one place, on every phone in the house.",
  },
  {
    title: "It asks less of you",
    text: "What comes back every week adds itself. You only tick it off.",
  },
  {
    title: "Yours to take along",
    text: "Download everything at any time, in files that other apps can open.",
  },
];

const PLANS = [
  {
    name: "Just us",
    price: "$0",
    detail: "For two people",
    points: ["Chores and lists", "One calendar"],
    action: "Start for free",
  },
  {
    name: "Whole house",
    price: "$6",
    detail: "A month, for up to eight people",
    points: ["Everything in Just us", "Bills and budgets", "Reminders on your phone"],
    action: "Try it for 30 days",
    isPopular: true,
  },
  {
    name: "Two houses",
    price: "$10",
    detail: "A month, for families in two places",
    points: ["Everything in Whole house", "Share a part with the other house"],
    action: "Try it for 30 days",
  },
];

const QUESTIONS = [
  {
    question: "Can I stop at any time?",
    answer: "Yes. You keep what you made, and can download it for 90 days.",
  },
  {
    question: "Do my children need an account?",
    answer: "No. They can have a name on the list without signing in.",
  },
  {
    question: "Who can see our lists?",
    answer: "Only the people you invite.",
  },
];

/** The front page of a product: what it is, why, what it costs and common questions. */
export default function Landing() {
  return (
    <Page
      title="A calmer house"
      description="Homebase keeps the chores, bills and plans of your household in one place."
      actions={<Button href="/sign-up">Start for free</Button>}
    >
      <Grid columns="main-side">
        <Card title="Who did what this week">
          <BarList
            aria-label="Chores done this week"
            data={[
              { label: "Sam", value: 9 },
              { label: "Ana", value: 8 },
              { label: "Leo", value: 5 },
            ]}
          />
        </Card>
        <Card>
          <Stack>
            <Stat label="Homes that use it" value="12,400" />
            <Stat label="Chores done last year" value="3.1 million" />
          </Stack>
        </Card>
      </Grid>

      <Section title="Why people stay">
        <Grid columns={3}>
          {REASONS.map(({ title, text }) => (
            <Stack key={title} gap="xs">
              <Text isStrong>{title}</Text>
              <Text isMuted>{text}</Text>
            </Stack>
          ))}
        </Grid>
      </Section>

      <Section title="What it costs">
        <Grid columns={3}>
          {PLANS.map((plan) => (
            <Card
              key={plan.name}
              title={plan.name}
              actions={plan.isPopular && <Badge tone="info">Most chosen</Badge>}
            >
              <Stack>
                <Stat label={plan.detail} value={plan.price} />
                <Stack gap="xs">
                  {plan.points.map((point) => (
                    <Text key={point}>{point}</Text>
                  ))}
                </Stack>
                <Button href="/sign-up" variant={plan.isPopular ? "solid" : "outline"}>
                  {plan.action}
                </Button>
              </Stack>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section title="Questions">
        <DisclosureGroup>
          {QUESTIONS.map(({ question, answer }) => (
            <Disclosure key={question} id={question} title={question}>
              <Text>{answer}</Text>
            </Disclosure>
          ))}
        </DisclosureGroup>
      </Section>

      <Separator />
      <Stack orientation="horizontal" isWrapped>
        <Link href="/privacy" isQuiet>
          Privacy
        </Link>
        <Link href="/terms" isQuiet>
          Terms
        </Link>
        <Link href="/help" isQuiet>
          Help
        </Link>
      </Stack>
    </Page>
  );
}
