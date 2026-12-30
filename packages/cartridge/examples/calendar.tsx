import { useState } from "react";
import { parseDate, parseTime } from "@internationalized/date";
import {
  Button,
  DatePicker,
  FormDialog,
  Grid,
  Page,
  Schedule,
  type ScheduleItem,
  TextField,
  TimeField,
  toastQueue,
} from "@longplay/cartridge";

const DAYS = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"];

const START: ScheduleItem[] = [
  {
    id: "standup",
    title: "Stand-up",
    date: "2026-12-29",
    startTime: "09:30",
    endTime: "10:00",
    color: "var(--ct-chart-1)",
    description: "Work",
  },
  {
    id: "dinner",
    title: "Dinner with Alex",
    date: "2026-12-30",
    startTime: "18:00",
    endTime: "20:00",
    color: "var(--ct-chart-2)",
    description: "Home",
  },
  { id: "bins", title: "Take the bins out", date: "2026-12-31", isDone: false },
];

interface Slot {
  date: string;
  startTime: string;
  endTime: string;
}

const hourAfter = (time: string) =>
  parseTime(time).add({ hours: 1 }).toString().slice(0, 5);

/** A week by the hour. Press or drag over an empty hour to add something there. */
export default function Calendar() {
  const [items, setItems] = useState(START);
  const [slot, setSlot] = useState<Slot | null>(null);

  function add(form: FormData) {
    const id = `new-${items.length}`;
    const item = {
      id,
      title: String(form.get("title")),
      date: String(form.get("date")),
      startTime: String(form.get("start")).slice(0, 5),
      endTime: String(form.get("end")).slice(0, 5),
    };
    setItems((all) => [...all, item]);
    toastQueue.add(`${item.title} added`, {
      tone: "success",
      actionLabel: "Undo",
      onAction: () => setItems((all) => all.filter((other) => other.id !== id)),
    });
  }

  return (
    <Page
      title="This week"
      width="full"
      actions={
        <Button
          onPress={() =>
            setSlot({ date: DAYS[0]!, startTime: "09:00", endTime: "10:00" })
          }
        >
          Add
        </Button>
      }
    >
      <Schedule
        aria-label="This week"
        days={DAYS}
        items={items}
        now={new Date("2026-12-30T11:20")}
        onCreate={({ date, startTime, endTime = hourAfter(startTime) }) =>
          setSlot({ date, startTime, endTime })
        }
        onDoneChange={(id, isDone) =>
          setItems((all) =>
            all.map((item) => (item.id === id ? { ...item, isDone } : item)),
          )
        }
      />
      {slot && (
        <FormDialog
          title="New event"
          submitLabel="Add event"
          isOpen
          onOpenChange={(isOpen) => !isOpen && setSlot(null)}
          onSubmit={add}
        >
          <TextField name="title" label="What" isRequired autoFocus />
          <DatePicker
            name="date"
            label="Day"
            defaultValue={parseDate(slot.date)}
            isRequired
          />
          <Grid>
            <TimeField
              name="start"
              label="Starts"
              defaultValue={parseTime(slot.startTime)}
              isRequired
            />
            <TimeField
              name="end"
              label="Ends"
              defaultValue={parseTime(slot.endTime)}
              isRequired
            />
          </Grid>
        </FormDialog>
      )}
    </Page>
  );
}
