# Tables

From a few rows to thousands. The `table` example is a whole page with search, filters and pages; `detail` has one with a total.

## Pick the list

- Rows with the same few facts, to compare or sort: `Table`.
- Rows to open, tick or swipe through: `GridList`. It fits a phone better.
- Plain choices: `ListBox`.

## Fit it on a phone

With four columns or more, mark one or two that matter less with `isSecondary`. On a phone their values stand under the row's name. When every column matters, pin the name instead, so it stays while the rest scrolls sideways:

```tsx
import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableFooter,
  TableHeader,
} from "@longplay/cartridge";

<Table aria-label="Spending by month" maxHeight={480}>
  <TableHeader>
    <Column isRowHeader isPinned>
      Category
    </Column>
    <Column isNumeric>October</Column>
    <Column isNumeric>November</Column>
    <Column isNumeric>December</Column>
  </TableHeader>
  <TableBody>
    <Row>
      <Cell>Food</Cell>
      <Cell isNumeric>$480</Cell>
      <Cell isNumeric>$510</Cell>
      <Cell isNumeric>$560</Cell>
    </Row>
  </TableBody>
  <TableFooter>
    <Row>
      <Cell>Total</Cell>
      <Cell isNumeric>$480</Cell>
      <Cell isNumeric>$510</Cell>
      <Cell isNumeric>$560</Cell>
    </Row>
  </TableFooter>
</Table>;
```

## What you want, and how

| You want                             | Use                                                                           |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| Headings that stay while rows scroll | `Table maxHeight`                                                             |
| Totals                               | `TableFooter` with one `Row`. You add them up                                 |
| Groups that open                     | `treeColumn` on `Table`, with a `Row` inside a `Row`                          |
| Columns people make wider            | `allowsResizing`, and keep the widths from `onResizeEnd` as `defaultWidth`    |
| Sorting                              | `allowsSorting` on `Column`, `sortDescriptor` and `onSortChange` on `Table`   |
| Change a value in its place          | A field with `variant="ghost"` in the `Cell`, such as `NumberField`           |
| Pick rows, then act on them          | `selectionMode="multiple"` with an `ActionBar`                                |
| Hundreds of rows                     | `isVirtualized`, with a `SearchField` because the browser can't find them all |
| Rows that arrive in parts            | `onLoadMore` and `isPending` on `TableBody`                                   |
| Another order                        | `dragAndDropHooks`                                                            |

## Let people choose the columns

Keep the columns in a list and give it to `TableHeader` and every `Row`. A `Menu selectionMode="multiple"` changes the list.

```tsx
import {
  Button,
  Cell,
  Column,
  Menu,
  MenuItem,
  MenuTrigger,
  Row,
  Table,
  TableBody,
  TableHeader,
} from "@longplay/cartridge";

const shown = COLUMNS.filter((column) => visible.has(column.id));

<MenuTrigger>
  <Button variant="outline">Columns</Button>
  <Menu
    items={COLUMNS}
    selectionMode="multiple"
    selectedKeys={visible}
    disabledKeys={["name"]}
    onSelectionChange={(keys) =>
      setVisible(new Set(keys === "all" ? COLUMNS.map((c) => c.id) : keys))
    }
  >
    {(column) => <MenuItem>{column.title}</MenuItem>}
  </Menu>
</MenuTrigger>;

<Table aria-label="Customers">
  <TableHeader columns={shown}>
    {(column) => <Column isRowHeader={column.id === "name"}>{column.title}</Column>}
  </TableHeader>
  <TableBody items={customers} dependencies={[shown]}>
    {(customer) => (
      <Row columns={shown}>{(column) => <Cell>{customer[column.id]}</Cell>}</Row>
    )}
  </TableBody>
</Table>;
```
