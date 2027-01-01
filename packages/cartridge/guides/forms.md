# Forms

From one field to a page that is saved with a button. The `settings` and `side-panel` examples are whole pages built this way.

## Pick the shape

- To add or change one thing, use `FormDialog`. It has the form, its Cancel and main button, the progress and the message when saving fails.
- For a page of settings, use a plain `<form>` in a `Card`, with a `Button type="submit"` at the end.
- When a change applies at once, such as reminders on or off, use a `Switch` and no form.

## Name every field

Give each field a `label` and a `name`. The form then collects the values, so most forms need no state. `ToggleGroup` and `TagGroup` are left out of it: hold theirs with `value` or `selectedKeys` and `onChange`, and add it when you save.

```tsx
import {
  Button,
  DialogTrigger,
  FormDialog,
  NumberField,
  TextField,
} from "@longplay/cartridge";

<DialogTrigger>
  <Button>Add account</Button>
  <FormDialog
    title="Add account"
    submitLabel="Add account"
    onSubmit={async (form) => {
      await saveAccount({ name: form.get("name"), balance: Number(form.get("balance")) });
    }}
  >
    <TextField name="name" label="Name" isRequired />
    <NumberField name="balance" label="Balance" defaultValue={0} />
  </FormDialog>
</DialogTrigger>;
```

## Hold a value only when you need it

Every field works the same way. `defaultValue` starts it and leaves it alone. `value` with `onChange` holds it in your state, for when something else on the page depends on it. `onChange` gives the value, never an event.

| Field                                    | Value                                                  |
| ---------------------------------------- | ------------------------------------------------------ |
| `TextField`, `TextArea`, `SearchField`   | text                                                   |
| `NumberField`                            | a number, or `NaN` when empty                          |
| `Select`, `ComboBox`, `ToggleGroup`      | the `id`, or null                                      |
| the same with `selectionMode="multiple"` | an array of ids                                        |
| `CheckboxGroup`                          | an array of each `Checkbox`'s `value`                  |
| `RadioGroup`                             | the `value` of one `Radio`                             |
| `DatePicker`, `TimeField`                | a date or time from `@internationalized/date`, or null |

`Checkbox` and `Switch` are on or off, so they use `isSelected`, `defaultSelected` and `onChange`.

In a form, `form.get("time")` of a `TimeField` is `"08:00:00"`, and of a `DatePicker` it is `"2026-12-30"`. For fields with several values use `form.getAll("days")`.

## Say what's wrong

`isRequired`, `type="email"`, `minValue` and `maxValue` are checked when people save, and the message appears under the field. For your own check, `validate` returns the message, or null when it's fine.

```tsx
import { TextField } from "@longplay/cartridge";

<TextField
  name="code"
  label="Mission code"
  description="Two to four letters, such as RUN"
  validate={(code) =>
    /^[A-Z]{2,4}$/.test(code) ? null : "Use two to four capital letters."
  }
/>;
```

When the server says no, set `isInvalid` and `errorMessage` on the field it's about. When it isn't about one field, show an `Alert tone="danger"` at the top of the form and keep what people typed.

## After saving

Say so with `toastQueue.add("Saved", { tone: "success" })`. If it can be undone, offer that instead of asking first:

```tsx
import { toastQueue } from "@longplay/cartridge";

toastQueue.add("Bill deleted", { actionLabel: "Undo", onAction: () => restore() });
```

Ask with `AlertDialog` only when it can't be undone.

## Lay it out

A long form, from about four fields, goes in `FieldRows`. It draws rows with lines between them instead of a box around every field. A `TitleField` can start it when the name matters most. Use `Switch` for what is on or off, and put anything without a `label` of its own in a `FieldRow`.

```tsx
import {
  DatePicker,
  FieldRow,
  FieldRows,
  Switch,
  TextField,
  TitleField,
  ToggleButton,
  ToggleGroup,
} from "@longplay/cartridge";

<FieldRows>
  <TitleField aria-label="Name" name="name" size="md" placeholder="Name" isRequired />
  <DatePicker label="Day" name="day" />
  <Switch name="all-day">All day</Switch>
  <TextField label="Place" name="place" />
  <FieldRow label="Who">
    <ToggleGroup defaultValue="both">
      <ToggleButton id="me">Me</ToggleButton>
      <ToggleButton id="both">Both</ToggleButton>
    </ToggleGroup>
  </FieldRow>
</FieldRows>;
```

Shorter forms keep their boxes. `Stack` puts fields under each other. `Grid` puts two short ones side by side, and under each other on a phone. Keep one order, one column of labels, and one solid button.
