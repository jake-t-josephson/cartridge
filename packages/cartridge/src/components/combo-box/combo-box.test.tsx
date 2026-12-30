// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ComboBox, ListBoxItem } from "../../index";

afterEach(cleanup);

const people = [
  { id: "a", name: "Coffee" },
  { id: "b", name: "Gym" },
];

it.each(["isDisabled", "isReadOnly"])("keeps what is picked while %s", async (state) => {
  const onChange = vi.fn();
  render(
    <ComboBox
      label="Merchants"
      selectionMode="multiple"
      defaultValue={["a"]}
      onChange={onChange}
      {...{ [state]: true }}
    >
      <ListBoxItem id="a">Coffee</ListBoxItem>
    </ComboBox>,
  );
  const tag = screen.getByRole("row", { name: "Coffee" });
  expect(within(tag).queryByRole("button")).toBeNull();
  tag.focus();
  await userEvent.keyboard("{Delete}");
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.getByRole("row", { name: "Coffee" })).toBeTruthy();
});

it("keeps showing what is picked while you filter the items yourself", async () => {
  const onChange = vi.fn();
  function Search() {
    const [text, setText] = useState("");
    return (
      <ComboBox
        label="Merchants"
        selectionMode="multiple"
        defaultValue={["a"]}
        onChange={onChange}
        items={people.filter(({ name }) => name.toLowerCase().includes(text))}
        inputValue={text}
        onInputChange={setText}
      >
        {(person) => <ListBoxItem>{person.name}</ListBoxItem>}
      </ComboBox>
    );
  }
  render(<Search />);
  await userEvent.type(screen.getByRole("combobox"), "gy");
  await userEvent.keyboard("{ArrowDown}{Enter}{Escape}");
  expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
  await userEvent.type(screen.getByRole("combobox"), "zz");
  expect(
    screen.getAllByRole("row", { hidden: true }).map((row) => row.textContent),
  ).toEqual(["Coffee", "Gym"]);
});

it("says that nothing matches when it stays open without items", async () => {
  render(
    <ComboBox label="Merchant" defaultItems={people} allowsEmptyCollection>
      {(person) => <ListBoxItem>{person.name}</ListBoxItem>}
    </ComboBox>,
  );
  await userEvent.type(screen.getByRole("combobox"), "zz");
  expect(screen.getByText("Nothing matches")).toBeTruthy();
});
