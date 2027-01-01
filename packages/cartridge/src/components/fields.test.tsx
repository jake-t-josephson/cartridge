// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import { parseDate, parseTime } from "@internationalized/date";
import {
  Button,
  ButtonGroup,
  Checkbox,
  CheckboxGroup,
  ColorSwatchPicker,
  ComboBox,
  DatePicker,
  DateRangePicker,
  FileButton,
  InputAddon,
  InputGroup,
  ListBoxItem,
  NumberField,
  Radio,
  RadioGroup,
  SearchField,
  Select,
  Slider,
  Switch,
  Tag,
  TagGroup,
  TextArea,
  TextField,
  TimeField,
  UIProvider,
} from "../index";

afterEach(cleanup);

const described = (element: HTMLElement) =>
  (element.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent ?? "")
    .join(" ");

it.each([
  ["TextField", TextField, "textbox"],
  ["TextArea", TextArea, "textbox"],
  ["NumberField", NumberField, "textbox"],
  ["SearchField", SearchField, "searchbox"],
] as const)("%s reads out its help, then its error", (_name, Field, role) => {
  const { rerender } = render(<Field label="Trip" description="Where to" />);
  const input = () => screen.getByRole(role, { name: "Trip" });
  expect(described(input())).toContain("Where to");
  rerender(
    <Field label="Trip" description="Where to" errorMessage="Say where" isInvalid />,
  );
  expect(described(input())).toContain("Say where");
  expect(input().getAttribute("aria-invalid")).toBe("true");
});

it("hides an error until the field is invalid", () => {
  render(<TextField label="Trip" errorMessage="Say where" />);
  expect(screen.queryByText("Say where")).toBeNull();
});

it("gives the text as people type, in fields of one line and several", async () => {
  const onChange = vi.fn();
  render(
    <>
      <TextField label="Name" onChange={onChange} />
      <TextArea label="Notes" onChange={onChange} />
    </>,
  );
  await userEvent.type(screen.getByLabelText("Name"), "Jo");
  expect(onChange).toHaveBeenLastCalledWith("Jo");
  await userEvent.type(screen.getByLabelText("Notes"), "Hi");
  expect(onChange).toHaveBeenLastCalledWith("Hi");
});

it("clears a search with Escape and with the button", async () => {
  const onChange = vi.fn();
  render(<SearchField label="Search" defaultValue="gym" onChange={onChange} />);
  const input = screen.getByRole<HTMLInputElement>("searchbox");
  await userEvent.type(input, "{Escape}");
  expect(input.value).toBe("");
  await userEvent.type(input, "bar");
  await userEvent.click(screen.getByRole("button"));
  expect(onChange).toHaveBeenLastCalledWith("");
});

it("reads money, steps within its limits and gives NaN when empty", async () => {
  const onChange = vi.fn();
  render(
    <NumberField
      label="Sets"
      defaultValue={2}
      maxValue={3}
      showSteppers
      onChange={onChange}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /increase/i }));
  expect(onChange).toHaveBeenLastCalledWith(3);
  expect(
    screen.getByRole<HTMLButtonElement>("button", { name: /increase/i }).disabled,
  ).toBe(true);
  await userEvent.clear(screen.getByRole("textbox", { name: "Sets" }));
  await userEvent.tab();
  expect(onChange).toHaveBeenLastCalledWith(NaN);
});

it("formats money", () => {
  render(
    <NumberField
      label="Budget"
      defaultValue={40}
      formatOptions={{ style: "currency", currency: "USD" }}
    />,
  );
  expect(screen.getByLabelText<HTMLInputElement>("Budget").value).toBe("$40.00");
});

it("picks with checkboxes, radios and a switch, by keyboard too", async () => {
  const several = vi.fn();
  const one = vi.fn();
  const on = vi.fn();
  render(
    <>
      <CheckboxGroup label="Days" onChange={several}>
        <Checkbox value="mon">Monday</Checkbox>
        <Checkbox value="tue">Tuesday</Checkbox>
      </CheckboxGroup>
      <RadioGroup label="Repeats" defaultValue="week" onChange={one}>
        <Radio value="week">Weekly</Radio>
        <Radio value="month">Monthly</Radio>
      </RadioGroup>
      <Switch onChange={on}>Private</Switch>
    </>,
  );
  await userEvent.click(screen.getByRole("checkbox", { name: "Tuesday" }));
  await userEvent.click(screen.getByRole("checkbox", { name: "Monday" }));
  expect(several).toHaveBeenLastCalledWith(["tue", "mon"]);
  screen.getByRole("radio", { name: "Weekly" }).focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(one).toHaveBeenLastCalledWith("month");
  screen.getByRole("switch", { name: "Private" }).focus();
  await userEvent.keyboard(" ");
  expect(on).toHaveBeenLastCalledWith(true);
});

it("says a checkbox is half checked", () => {
  render(<Checkbox isIndeterminate>All</Checkbox>);
  expect(
    screen.getByRole<HTMLInputElement>("checkbox", { name: "All" }).indeterminate,
  ).toBe(true);
});

it("doesn't change what is disabled", async () => {
  const onChange = vi.fn();
  render(
    <>
      <Checkbox isDisabled onChange={onChange}>
        One
      </Checkbox>
      <Switch isDisabled onChange={onChange}>
        Two
      </Switch>
      <TextField label="Three" isDisabled onChange={onChange} />
    </>,
  );
  await userEvent.click(screen.getByText("One"));
  await userEvent.click(screen.getByText("Two"));
  await userEvent.type(screen.getByLabelText("Three"), "x");
  expect(onChange).not.toHaveBeenCalled();
});

it("picks from a select and gives the id", async () => {
  const onChange = vi.fn();
  render(
    <Select label="Account" onChange={onChange}>
      <ListBoxItem id="chk">Checking</ListBoxItem>
      <ListBoxItem id="sav">Savings</ListBoxItem>
    </Select>,
  );
  const button = screen.getByRole("button", { name: /Account/ });
  expect(button.textContent).toContain("Select…");
  await userEvent.click(button);
  await userEvent.click(screen.getByRole("option", { name: "Savings" }));
  expect(onChange).toHaveBeenLastCalledWith("sav");
  expect(button.textContent).toContain("Savings");
});

it("filters a combo box as you type, and picks with Enter", async () => {
  const onChange = vi.fn();
  render(
    <ComboBox
      label="Merchant"
      defaultItems={[
        { id: "a", name: "Coffee" },
        { id: "b", name: "Gym" },
      ]}
      onChange={onChange}
    >
      {(item: { id: string; name: string }) => <ListBoxItem>{item.name}</ListBoxItem>}
    </ComboBox>,
  );
  await userEvent.type(screen.getByRole("combobox", { name: "Merchant" }), "gy");
  expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Gym"]);
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(onChange).toHaveBeenLastCalledWith("b");
});

it("picks several from a select, as an array", async () => {
  const onChange = vi.fn();
  render(
    <Select
      label="Accounts"
      selectionMode="multiple"
      defaultValue={["chk"]}
      onChange={onChange}
    >
      <ListBoxItem id="chk">Checking</ListBoxItem>
      <ListBoxItem id="sav">Savings</ListBoxItem>
    </Select>,
  );
  const button = screen.getByRole("button", { name: /Accounts/ });
  await userEvent.click(button);
  await userEvent.click(screen.getByRole("option", { name: "Savings" }));
  expect(onChange).toHaveBeenLastCalledWith(["chk", "sav"]);
  expect(button.textContent).toMatch(/Checking.*Savings/);
});

it("picks several from a combo box, and takes one back with its tag", async () => {
  const onChange = vi.fn();
  render(
    <ComboBox
      label="Merchants"
      selectionMode="multiple"
      defaultValue={["a"]}
      onChange={onChange}
    >
      <ListBoxItem id="a">Coffee</ListBoxItem>
      <ListBoxItem id="b">Gym</ListBoxItem>
    </ComboBox>,
  );
  await userEvent.type(screen.getByRole("combobox", { name: "Merchants" }), "gy");
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
  await userEvent.keyboard("{Escape}");
  const tag = screen.getByRole("row", { name: "Coffee" });
  await userEvent.click(within(tag).getByRole("button"));
  expect(onChange).toHaveBeenLastCalledWith(["b"]);
});

it("takes a time from the keyboard", async () => {
  const onChange = vi.fn();
  render(
    <TimeField
      label="Starts"
      description="In your own time"
      defaultValue={parseTime("09:00")}
      onChange={onChange}
    />,
  );
  await userEvent.click(screen.getByRole("spinbutton", { name: /hour/ }));
  await userEvent.keyboard("{ArrowUp}");
  expect(String(onChange.mock.lastCall?.[0])).toBe("10:00:00");
});

it("moves a slider with the arrow keys", async () => {
  const onChange = vi.fn();
  render(<Slider label="Volume" defaultValue={50} step={5} onChange={onChange} />);
  screen.getByRole("slider").focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onChange).toHaveBeenLastCalledWith(55);
});

it("gives back the colour you passed in", async () => {
  const onChange = vi.fn();
  render(
    <ColorSwatchPicker
      label="Colour"
      colors={["#FF0000", "#0000FF"]}
      disabledColors={["#FF0000"]}
      onChange={onChange}
    />,
  );
  const [red, blue] = screen.getAllByRole("option");
  await userEvent.click(red!);
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.click(blue!);
  expect(onChange).toHaveBeenLastCalledWith("#0000FF");
});

it("picks a day from the calendar of a date field", async () => {
  const onChange = vi.fn();
  render(
    <DatePicker label="Due" defaultValue={parseDate("2026-05-10")} onChange={onChange} />,
  );
  await userEvent.click(screen.getByRole("button", { name: /calendar/i }));
  await userEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", { name: /May 14/ }),
  );
  expect(String(onChange.mock.lastCall?.[0])).toBe("2026-05-14");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("picks two days for a range", async () => {
  const onChange = vi.fn();
  render(
    <DateRangePicker
      label="Trip"
      defaultValue={{ start: parseDate("2026-05-01"), end: parseDate("2026-05-02") }}
      onChange={onChange}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /calendar/i }));
  const day = (name: RegExp) =>
    within(screen.getByRole("dialog")).getByRole("button", { name });
  await userEvent.click(day(/May 10/));
  await userEvent.click(day(/May 12/));
  const range = onChange.mock.lastCall?.[0] as { start: object; end: object };
  expect([String(range.start), String(range.end)]).toEqual(["2026-05-10", "2026-05-12"]);
});

it("keeps the words beside a field in a group", () => {
  render(
    <InputGroup>
      <InputAddon>$</InputAddon>
      <TextField aria-label="Amount in dollars" />
    </InputGroup>,
  );
  expect(screen.getByRole("textbox", { name: "Amount in dollars" })).toBeTruthy();
  expect(screen.getByText("$")).toBeTruthy();
});

it("sends its values with a form, and stops when something required is missing", async () => {
  const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    return Object.fromEntries(new FormData(e.currentTarget));
  });
  render(
    <form onSubmit={onSubmit}>
      <TextField label="Name" name="name" isRequired />
      <button type="submit">Save</button>
    </form>,
  );
  await userEvent.click(screen.getByText("Save"));
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.type(screen.getByLabelText(/Name/), "Jo");
  await userEvent.click(screen.getByText("Save"));
  expect(onSubmit.mock.results[0]?.value).toEqual({ name: "Jo" });
});

it("marks a sensitive number while the app is private", () => {
  const { container } = render(
    <UIProvider isPrivate>
      <NumberField label="Balance" defaultValue={5} isSensitive />
    </UIProvider>,
  );
  expect(container.querySelector("[data-sensitive]")).toBeTruthy();
});

it("turns off what is inside a search box that is disabled", () => {
  render(
    <SearchField
      label="Search"
      isDisabled
      tags={
        <TagGroup aria-label="Filters" onRemove={() => {}}>
          <Tag id="a">Checking</Tag>
        </TagGroup>
      }
      actions={<Button>Filters</Button>}
    />,
  );
  expect(screen.getByRole("button", { name: "Filters" }).closest("[inert]")).toBeTruthy();
  expect(screen.getByText("Checking").closest("[inert]")).toBeTruthy();
});

it("keeps the words of a button that is busy", () => {
  render(<Button isPending>Save</Button>);
  const words = screen.getByText("Save");
  expect(words.className).toBe("ct-button__pending");
  expect(screen.getByRole("button", { name: /Save/ })).toBeTruthy();
});

it("gives a file button the look of its group", () => {
  render(
    <ButtonGroup variant="solid">
      <FileButton onChange={() => {}}>Import</FileButton>
    </ButtonGroup>,
  );
  expect(screen.getByRole("button").dataset.variant).toBe("solid");
});

it("shows a dash in a plain number field that is empty", () => {
  render(
    <>
      <NumberField aria-label="Plain" variant="ghost" />
      <NumberField aria-label="Boxed" />
    </>,
  );
  expect(screen.getByRole("textbox", { name: "Plain" }).getAttribute("placeholder")).toBe(
    "–",
  );
  expect(screen.getByRole("textbox", { name: "Boxed" }).getAttribute("placeholder")).toBe(
    null,
  );
});

it("searches a Select, and shows a nested item under its own name", async () => {
  const onChange = vi.fn();
  render(
    <Select label="Category" searchLabel="Search categories" onChange={onChange}>
      <ListBoxItem id="home">Home</ListBoxItem>
      <ListBoxItem id="mortgage" textValue="Home / Mortgage" isNested>
        Mortgage
      </ListBoxItem>
      <ListBoxItem id="travel">Travel</ListBoxItem>
    </Select>,
  );
  await userEvent.click(screen.getByRole("button", { name: /Category/ }));
  const search = screen.getByRole("searchbox", { name: "Search categories" });
  await userEvent.type(search, "home");
  expect(screen.getAllByRole("option").map((item) => item.textContent)).toEqual([
    "Home",
    "Mortgage",
  ]);
  await userEvent.clear(search);
  await userEvent.type(search, "zzz");
  expect(screen.getByText("Nothing matches")).toBeTruthy();
  await userEvent.clear(search);
  await userEvent.type(search, "mort{Enter}");
  expect(onChange).toHaveBeenCalledExactlyOnceWith("mortgage");
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(screen.getByRole("button", { name: /Category/ }).textContent).toBe("Mortgage");
});
