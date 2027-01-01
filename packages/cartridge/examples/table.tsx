import { useState } from "react";
import type { SortDescriptor } from "react-aria-components";
import {
  AlertDialog,
  Badge,
  Button,
  Card,
  Cell,
  Column,
  Menu,
  MenuItem,
  MenuTrigger,
  Page,
  Pagination,
  Row,
  Table,
  TableBody,
  TableHeader,
} from "@longplay/cartridge";
import { MoreHorizontal } from "lucide-react";

const NAMES = ["Alex", "Casey", "Drew", "Jordan", "Kai", "Morgan", "Noor", "Robin"];
const START = NAMES.map((name, i) => ({
  id: name.toLowerCase(),
  name,
  role: i === 0 ? "Owner" : "Member",
  visits: (i * 13) % 40,
}));
type Person = (typeof START)[number];

const PAGE = 5;

/** A table to sort and page through, with a menu on each row and a question before removing. On a phone the role stands under the name. */
export default function People() {
  const [people, setPeople] = useState(START);
  const [sort, setSort] = useState<SortDescriptor>({
    column: "name",
    direction: "ascending",
  });
  const [page, setPage] = useState(1);
  const [leaving, setLeaving] = useState<Person | null>(null);

  const column = sort.column as "name" | "visits";
  const sorted = [...people].sort((a, b) => {
    const order = a[column] < b[column] ? -1 : a[column] > b[column] ? 1 : 0;
    return sort.direction === "descending" ? -order : order;
  });
  const totalPages = Math.max(1, Math.ceil(people.length / PAGE));
  const current = Math.min(page, totalPages);

  return (
    <Page title="People" description={`${people.length} can see this`}>
      <Card isPadded={false}>
        <Table aria-label="People" sortDescriptor={sort} onSortChange={setSort}>
          <TableHeader>
            <Column id="name" isRowHeader allowsSorting>
              Name
            </Column>
            <Column isSecondary>Role</Column>
            <Column id="visits" isNumeric allowsSorting>
              Visits
            </Column>
            <Column>Actions</Column>
          </TableHeader>
          <TableBody items={sorted.slice((current - 1) * PAGE, current * PAGE)}>
            {(person) => (
              <Row>
                <Cell>{person.name}</Cell>
                <Cell>
                  <Badge tone={person.role === "Owner" ? "info" : "neutral"}>
                    {person.role}
                  </Badge>
                </Cell>
                <Cell isNumeric>{person.visits}</Cell>
                <Cell>
                  <MenuTrigger>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="ghost"
                      aria-label={`More for ${person.name}`}
                    >
                      <MoreHorizontal aria-hidden />
                    </Button>
                    <Menu>
                      <MenuItem tone="danger" onAction={() => setLeaving(person)}>
                        Remove
                      </MenuItem>
                    </Menu>
                  </MenuTrigger>
                </Cell>
              </Row>
            )}
          </TableBody>
        </Table>
      </Card>
      <Pagination value={current} totalPages={totalPages} onChange={setPage} />
      <AlertDialog
        tone="danger"
        title={`Remove ${leaving?.name ?? "this person"}?`}
        description="They can't open this any more. You can invite them again."
        confirmLabel="Remove"
        isOpen={leaving !== null}
        onOpenChange={(isOpen) => !isOpen && setLeaving(null)}
        onConfirm={() => setPeople((all) => all.filter(({ id }) => id !== leaving?.id))}
      />
    </Page>
  );
}
