import { useState, type FormEvent } from "react";
import { parseTime } from "@internationalized/date";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  FieldRows,
  ListBoxItem,
  NumberField,
  Page,
  Select,
  Stack,
  Switch,
  TextArea,
  TextField,
  TimeField,
  toastQueue,
} from "@longplay/cartridge";

const LANGUAGES = [
  { id: "en", name: "English" },
  { id: "es", name: "Spanish" },
  { id: "sv", name: "Swedish" },
];

const save = (values: Record<string, unknown>) =>
  new Promise<void>((resolve) => setTimeout(resolve, 600, values));

/** A form that is saved with a button, beside a setting that applies at once. */
export default function Settings() {
  const [languages, setLanguages] = useState<string[]>(["en"]);
  const [isSaving, setIsSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsSaving(true);
    setProblem(null);
    try {
      await save({ ...Object.fromEntries(form), languages, days: form.getAll("days") });
      toastQueue.add("Saved", { tone: "success" });
    } catch {
      setProblem("Check your connection and try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Page title="Settings" width="standard">
      <Card title="Reminders">
        <Switch defaultSelected>Remind me on this device</Switch>
      </Card>
      <Card title="Profile">
        <form onSubmit={submit}>
          <Stack>
            {problem && (
              <Alert tone="danger" title="Your changes weren't saved">
                {problem}
              </Alert>
            )}
            <FieldRows>
              <TextField name="name" label="Name" defaultValue="Sam Reed" isRequired />
              <TextField name="email" label="Email" type="email" isRequired />
              <Select
                label="Languages"
                description="The first one is used for emails."
                selectionMode="multiple"
                items={LANGUAGES}
                value={languages}
                onChange={(keys) => setLanguages(keys.map(String))}
              >
                {(language) => <ListBoxItem>{language.name}</ListBoxItem>}
              </Select>
              <TimeField
                name="time"
                label="Remind me at"
                defaultValue={parseTime("08:00")}
              />
              <NumberField
                name="ahead"
                label="Days ahead"
                defaultValue={2}
                minValue={0}
                maxValue={14}
                showSteppers
              />
              <CheckboxGroup name="days" label="On" defaultValue={["weekdays"]}>
                <Checkbox value="weekdays">Weekdays</Checkbox>
                <Checkbox value="weekends">Weekends</Checkbox>
              </CheckboxGroup>
              <TextArea name="about" label="About you" />
            </FieldRows>
            <Stack orientation="horizontal" justify="end">
              <Button type="submit" isPending={isSaving}>
                Save
              </Button>
            </Stack>
          </Stack>
        </form>
      </Card>
    </Page>
  );
}
