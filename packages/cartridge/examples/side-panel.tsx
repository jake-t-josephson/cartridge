import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  DescriptionList,
  DialogTrigger,
  EmptyState,
  FormDialog,
  Grid,
  GridList,
  GridListCell,
  GridListItem,
  ListBoxItem,
  Page,
  Select,
  SidePanel,
  Stack,
  TagGroup,
  Tag,
  Text,
  TextField,
} from "@longplay/cartridge";

const STATUSES = [
  { id: "todo", name: "To do", tone: "neutral" },
  { id: "doing", name: "In progress", tone: "info" },
  { id: "done", name: "Done", tone: "success" },
] as const;
type Status = (typeof STATUSES)[number]["id"];

interface Task {
  id: string;
  title: string;
  status: Status;
  due: string;
}

const START: Task[] = [
  { id: "1", title: "Book the venue", status: "doing", due: "Jan 8" },
  { id: "2", title: "Send invitations", status: "todo", due: "Jan 12" },
  { id: "3", title: "Pick a date", status: "done", due: "Dec 20" },
];

const statusOf = (id: Status) => STATUSES.find((status) => status.id === id)!;

/** Tasks to filter and add, with the picked one open beside the list. */
export default function Tasks() {
  const [tasks, setTasks] = useState(START);
  const [shown, setShown] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = tasks.find(({ id }) => id === openId);

  function change(id: string, status: Status) {
    setTasks((all) => all.map((task) => (task.id === id ? { ...task, status } : task)));
  }

  const list = (
    <Card isPadded={false}>
      <GridList
        aria-label="Tasks"
        isDivided
        items={tasks.filter(({ status }) => !shown.length || shown.includes(status))}
        dependencies={[openId]}
        renderEmptyState={() => <EmptyState title="No tasks with this status" />}
        onAction={(id) => setOpenId(String(id))}
      >
        {(task) => (
          <GridListItem textValue={task.title} isCurrent={task.id === openId}>
            <Stack orientation="horizontal" align="center">
              <Stack isGrowing>
                <Text isStrong isTruncated>
                  {task.title}
                </Text>
              </Stack>
              <GridListCell>
                <Badge tone={statusOf(task.status).tone}>
                  {statusOf(task.status).name}
                </Badge>
              </GridListCell>
            </Stack>
          </GridListItem>
        )}
      </GridList>
    </Card>
  );

  return (
    <Page
      title="Tasks"
      actions={
        <DialogTrigger>
          <Button>New task</Button>
          <FormDialog
            title="New task"
            submitLabel="Add task"
            onSubmit={(form) =>
              setTasks((all) => [
                ...all,
                {
                  id: String(all.length + 1),
                  title: String(form.get("title")),
                  status: "todo",
                  due: "Jan 30",
                },
              ])
            }
          >
            <TextField name="title" label="What needs doing" isRequired />
          </FormDialog>
        </DialogTrigger>
      }
      toolbar={
        <TagGroup
          aria-label="Filter by status"
          selectionMode="multiple"
          selectedKeys={shown}
          onSelectionChange={(keys) =>
            setShown(
              keys === "all" ? STATUSES.map(({ id }) => id) : [...keys].map(String),
            )
          }
          items={STATUSES}
        >
          {(status) => <Tag>{status.name}</Tag>}
        </TagGroup>
      }
    >
      {open ? (
        <Grid columns="main-side">
          {list}
          <SidePanel title={open.title} onOpenChange={() => setOpenId(null)}>
            <Stack>
              <Select
                label="Status"
                items={STATUSES}
                value={open.status}
                onChange={(status) => change(open.id, status as Status)}
              >
                {(status) => <ListBoxItem>{status.name}</ListBoxItem>}
              </Select>
              <DescriptionList items={[{ label: "Due", value: open.due }]} />
            </Stack>
          </SidePanel>
        </Grid>
      ) : (
        list
      )}
    </Page>
  );
}
