import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import {
  Barcode,
  Board,
  BoardCard,
  BoardColumn,
  Cell,
  Column,
  CreditCard,
  GridList,
  GridListItem,
  ListBox,
  ListBoxItem,
  Meter,
  ProgressBar,
  Row,
  Schedule,
  ScheduleList,
  ScheduleMonth,
  Table,
  TableBody,
  TableHeader,
  Timeline,
  Tree,
  TreeItem,
} from "../index";

const items = [{ id: "a", title: "Coffee", date: "2027-01-12", startTime: "09:00" }];

it("draws every collection on a server", () => {
  const html = renderToString(
    <>
      <Table aria-label="1">
        <TableHeader>
          <Column isRowHeader>Name</Column>
        </TableHeader>
        <TableBody>
          <Row>
            <Cell>Table coffee</Cell>
          </Row>
        </TableBody>
      </Table>
      <GridList aria-label="2" allowsHoldToSelect onLoadMore={() => {}} isPending>
        <GridListItem>Grid coffee</GridListItem>
      </GridList>
      <ListBox aria-label="3">
        <ListBoxItem>List coffee</ListBoxItem>
      </ListBox>
      <Tree aria-label="4">
        <TreeItem textValue="Tree coffee">Tree coffee</TreeItem>
      </Tree>
      <Board aria-label="5" onMove={() => {}}>
        <BoardColumn id="a" title="To do">
          <BoardCard id="1">Board coffee</BoardCard>
        </BoardColumn>
      </Board>
      <Schedule aria-label="6" days={["2027-01-12"]} items={items} />
      <ScheduleList aria-label="7" days={["2027-01-12"]} items={items} />
      <ScheduleMonth aria-label="8" month="2027-01" items={items} />
      <Timeline
        aria-label="9"
        items={[{ id: "a", title: "Timeline coffee", startDate: "2027-01-12" }]}
      />
      <Meter label="Meter coffee" value={4} />
      <ProgressBar label="Progress coffee" value={4} />
      <CreditCard title="Card coffee" />
      <Barcode aria-label="Coffee card" value="1234" />
    </>,
  );
  for (const word of [
    "Table",
    "Grid",
    "List",
    "Tree",
    "Board",
    "Timeline",
    "Meter",
    "Progress",
    "Card",
  ])
    expect(html).toContain(`${word} coffee`);
});
