import { useState } from "react";
import {
  ActionBar,
  Badge,
  Button,
  Card,
  EmptyState,
  GridList,
  GridListItem,
  GridListSection,
  Page,
  SearchField,
  Stack,
  Text,
  toastQueue,
} from "@longplay/cartridge";

const SHOPS = ["Corner Coffee", "Green Grocer", "City Water", "Paper & Ink", "Night Bus"];
const money = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD" });

const PAYMENTS = Array.from({ length: 1200 }, (_, i) => ({
  id: `payment-${i}`,
  day: `Day ${1200 / 4 - Math.floor(i / 4)}`,
  shop: SHOPS[(i * 7) % SHOPS.length]!,
  amount: 4 + ((i * 37) % 90),
}));
type Payment = (typeof PAYMENTS)[number];

function byDay(payments: Payment[]) {
  const days = new Map<string, Payment[]>();
  for (const payment of payments)
    days.set(payment.day, [...(days.get(payment.day) ?? []), payment]);
  return [...days].map(([day, rows]) => ({ id: day, rows }));
}

/** A long list by day: search it, load more while scrolling, pick several and undo. */
export default function LongList() {
  const [search, setSearch] = useState("");
  const [count, setCount] = useState(100);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);

  const found = PAYMENTS.filter(({ shop }) =>
    shop.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const shown = found.slice(0, count);

  function review() {
    const ids = picked;
    setReviewed((before) => [...before, ...ids]);
    setPicked([]);
    toastQueue.add(`${ids.length} reviewed`, {
      tone: "success",
      actionLabel: "Undo",
      onAction: () => setReviewed((before) => before.filter((id) => !ids.includes(id))),
    });
  }

  return (
    <Page
      title="Payments"
      description={`${found.length} in total`}
      toolbar={
        <SearchField
          aria-label="Search payments"
          placeholder="Search"
          value={search}
          onChange={setSearch}
        />
      }
    >
      {found.length === 0 ? (
        <EmptyState title="Nothing found" description="Try another word." />
      ) : (
        <Card isPadded={false}>
          <GridList
            aria-label="Payments"
            isDivided
            size="sm"
            isVirtualized
            allowsHoldToSelect
            items={byDay(shown)}
            dependencies={[reviewed]}
            selectedKeys={picked}
            onSelectionChange={(keys) =>
              setPicked(
                keys === "all" ? shown.map(({ id }) => id) : [...keys].map(String),
              )
            }
            onLoadMore={
              count < found.length ? () => setCount((before) => before + 100) : undefined
            }
          >
            {({ id, rows }) => (
              <GridListSection
                id={id}
                title={id}
                detail={money(rows.reduce((sum, { amount }) => sum + amount, 0))}
              >
                {rows.map((payment) => (
                  <GridListItem key={payment.id} id={payment.id} textValue={payment.shop}>
                    <Stack orientation="horizontal" align="center">
                      <Stack isGrowing>
                        <Text isStrong isTruncated>
                          {payment.shop}
                        </Text>
                      </Stack>
                      {!reviewed.includes(payment.id) && <Badge size="sm">New</Badge>}
                      <Text isNumeric isSensitive>
                        {money(payment.amount)}
                      </Text>
                    </Stack>
                  </GridListItem>
                ))}
              </GridListSection>
            )}
          </GridList>
        </Card>
      )}
      <ActionBar selectedCount={picked.length} onClear={() => setPicked([])}>
        <Button onPress={review}>Review</Button>
      </ActionBar>
    </Page>
  );
}
