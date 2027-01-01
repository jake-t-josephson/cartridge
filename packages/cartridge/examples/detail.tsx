import { useState } from "react";
import {
  Attachment,
  Badge,
  Button,
  Card,
  Cell,
  Column,
  CopyButton,
  DescriptionList,
  FileField,
  Grid,
  Page,
  Row,
  Stack,
  Step,
  Steps,
  Table,
  TableBody,
  TableFooter,
  TableHeader,
} from "@longplay/cartridge";

const ITEMS = [
  { id: "desk", name: "Standing desk", count: 1, price: 420 },
  { id: "lamp", name: "Desk lamp", count: 2, price: 38 },
  { id: "chair", name: "Chair", count: 1, price: 260 },
];
const money = (amount: number) => `$${amount.toLocaleString("en-US")}`;
const total = ITEMS.reduce((sum, item) => sum + item.count * item.price, 0);

/** One thing with everything about it, such as an order or a customer: facts, what's in it, its history and files. */
export default function Detail() {
  const [files, setFiles] = useState(["invoice.pdf"]);
  return (
    <Page
      title="Order 1042"
      description="Ordered on January 2 by Sam Reed"
      actions={<Button variant="outline">Ask for a refund</Button>}
    >
      <Grid columns="main-side">
        <Stack>
          <Card title="What's in it" isPadded={false}>
            <Table aria-label="What's in the order" size="sm" isBorderless>
              <TableHeader>
                <Column isRowHeader>Item</Column>
                <Column isNumeric>Number</Column>
                <Column isNumeric>Price</Column>
              </TableHeader>
              <TableBody items={ITEMS}>
                {(item) => (
                  <Row>
                    <Cell>{item.name}</Cell>
                    <Cell isNumeric>{item.count}</Cell>
                    <Cell isNumeric>{money(item.count * item.price)}</Cell>
                  </Row>
                )}
              </TableBody>
              <TableFooter>
                <Row>
                  <Cell>Total</Cell>
                  <Cell isNumeric>
                    {ITEMS.reduce((sum, item) => sum + item.count, 0)}
                  </Cell>
                  <Cell isNumeric>{money(total)}</Cell>
                </Row>
              </TableFooter>
            </Table>
          </Card>
          <Card title="Files">
            <FileField
              aria-label="Files"
              description="PDF or a photo"
              acceptedFileTypes={[".pdf", "image/*"]}
              allowsMultiple
              onChange={(added) =>
                setFiles([...new Set([...files, ...added.map((file) => file.name)])])
              }
            >
              {files.map((name) => (
                <Attachment
                  key={name}
                  title={name}
                  onRemove={() => setFiles(files.filter((file) => file !== name))}
                />
              ))}
            </FileField>
          </Card>
        </Stack>
        <Stack>
          <Card title="Details">
            <DescriptionList
              items={[
                { label: "Status", value: <Badge tone="info">On its way</Badge> },
                {
                  label: "Tracking",
                  value: (
                    <>
                      RX-20481
                      <CopyButton text="RX-20481" aria-label="Copy the tracking number" />
                    </>
                  ),
                },
                { label: "Paid with", value: "Card ending in 4821" },
              ]}
            />
          </Card>
          <Card title="Delivery">
            <Steps aria-label="Delivery">
              <Step title="Ordered" detail="Jan 2" isDone />
              <Step title="Packed" detail="Jan 3" isDone />
              <Step title="On its way" description="Expected on January 6" isCurrent />
              <Step title="Delivered" />
            </Steps>
          </Card>
        </Stack>
      </Grid>
    </Page>
  );
}
