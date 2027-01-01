// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { parseDate } from "@internationalized/date";
import { useState } from "react";
import {
  ChatInput,
  ChatMessage,
  ComboBox,
  CopyButton,
  DatePicker,
  DateRangePicker,
  FileField,
  ListBoxItem,
  RatingField,
  Step,
  Steps,
  TextField,
} from "../index";
import { giveSizes } from "../utils/test-sizes";

beforeAll(() => giveSizes());
afterEach(cleanup);

describe("TextField for a password", () => {
  it("shows what was typed, and hides it again", async () => {
    render(<TextField label="Password" type="password" defaultValue="hush" />);
    const field = screen.getByLabelText("Password") as HTMLInputElement;
    expect(field.type).toBe("password");
    const show = screen.getByRole("button", { name: "Show password" });
    expect(show.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(show);
    expect(field.type).toBe("text");
    expect(field.value).toBe("hush");
    await userEvent.click(show);
    expect(field.type).toBe("password");
  });
  it("leaves other fields without a button", () => {
    render(<TextField label="Name" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("ComboBox with onCreate", () => {
  function Tags({ onCreate }: { onCreate: (name: string) => void }) {
    const [tags, setTags] = useState([{ id: "trip", name: "Trip" }]);
    const [picked, setPicked] = useState<string[]>(["trip"]);
    return (
      <ComboBox
        label="Tags"
        selectionMode="multiple"
        defaultItems={tags}
        value={picked}
        onChange={(ids) => setPicked(ids.map(String))}
        onCreate={(name) => {
          onCreate(name);
          setTags([...tags, { id: name, name }]);
          setPicked([...picked, name]);
        }}
      >
        {(tag) => <ListBoxItem>{tag.name}</ListBoxItem>}
      </ComboBox>
    );
  }
  it.each(["a press", "the keyboard"])("makes a new tag with %s", async (way) => {
    const onCreate = vi.fn();
    render(<Tags onCreate={onCreate} />);
    const input = screen.getByRole("combobox");
    await userEvent.type(input, " Roof ");
    const option = screen.getByRole("option", { name: "Create “Roof”" });
    if (way === "a press") await userEvent.click(option);
    else await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onCreate.mock.calls).toEqual([["Roof"]]);
    expect((input as HTMLInputElement).value).toBe("");
    expect(screen.getAllByRole("row").map((tag) => tag.textContent)).toEqual([
      "Trip",
      "Roof",
    ]);
  });
  it("offers nothing new before anything is typed", async () => {
    render(<Tags onCreate={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /Tags/ }));
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });
});

describe("dates", () => {
  it("jumps to another year", async () => {
    render(
      <DatePicker
        label="Birthday"
        allowsYearPicking
        defaultValue={parseDate("2027-01-05")}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Birthday/ }));
    const [month, year] = screen.getAllByRole("combobox") as HTMLSelectElement[];
    const choose = (select: HTMLSelectElement, words: string) => {
      const option = [...select.options].find((o) => o.textContent === words)!;
      fireEvent.change(select, { target: { value: option.value } });
    };
    choose(year!, "1988");
    choose(month!, "June");
    expect(screen.getByRole("button", { name: /June 14, 1988/ })).toBeTruthy();
  });
  it("picks a period with one press", async () => {
    const onChange = vi.fn();
    const value = { start: parseDate("2026-12-01"), end: parseDate("2026-12-31") };
    render(
      <DateRangePicker
        label="Period"
        presets={[{ id: "dec", label: "December", value }]}
        onChange={onChange}
      />,
    );
    const open = screen.getByRole("button", { name: /Period/ });
    await userEvent.click(open);
    await userEvent.click(screen.getByRole("button", { name: "December" }));
    expect(onChange.mock.calls.at(-1)).toEqual([value]);
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(open);
    expect(
      screen.getByRole("button", { name: "December" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });
});

describe("FileField", () => {
  const pdf = new File(["a"], "roof.PDF", { type: "application/pdf" });
  const film = new File(["a"], "film.mov", { type: "video/quicktime" });
  const pick = (files: File[]) =>
    fireEvent.change(document.querySelector("input[type=file]")!, { target: { files } });

  it("takes the kinds it asks for, and says so about the others", () => {
    const onChange = vi.fn();
    render(
      <FileField
        label="Receipts"
        description="PDF"
        acceptedFileTypes={[".pdf", "image/*"]}
        allowsMultiple
        onChange={onChange}
      />,
    );
    expect(screen.getByRole("button", { name: "Pick files" })).toBeTruthy();
    pick([pdf, film]);
    expect(onChange.mock.calls).toEqual([[[pdf]]]);
    expect(screen.getByRole("alert").textContent).toMatch(/can’t go here/);
    pick([pdf]);
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("shows your own error while it is invalid", () => {
    render(<FileField label="Receipt" isInvalid errorMessage="Add one first" />);
    const group = screen.getByRole("group", { name: "Receipt" });
    const error = screen.getByText("Add one first");
    expect(group.getAttribute("aria-describedby")).toBe(error.id);
  });
});

describe("RatingField", () => {
  it("gives a number, and null when the stars are taken away", async () => {
    const onChange = vi.fn();
    render(<RatingField label="Rating" allowsEmpty onChange={onChange} />);
    const four = screen.getByRole("radio", { name: "4 stars" });
    await userEvent.click(four);
    expect((four as HTMLInputElement).checked).toBe(true);
    expect(document.querySelectorAll("[data-filled]")).toHaveLength(4);
    await userEvent.click(four);
    expect(onChange.mock.calls).toEqual([[4], [null]]);
    expect(document.querySelectorAll("[data-filled]")).toHaveLength(0);
  });
  it("goes with the arrow keys, and stays put when it's only shown", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <RatingField label="Rating" defaultValue={2} onChange={onChange} />,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith(3);
    onChange.mockClear();
    rerender(
      <RatingField label="Rating" value={2} isReadOnly allowsEmpty onChange={onChange} />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "2 stars" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("Steps", () => {
  it("says which are done and which is now, and goes back", async () => {
    const back = vi.fn();
    render(
      <Steps aria-label="Sign up">
        <Step title="Name" isDone onPress={back} />
        <Step title="Bank" isCurrent />
        <Step title="Finish" />
      </Steps>,
    );
    const [name, bank, finish] = screen.getAllByRole("listitem");
    expect(name!.textContent).toContain("Done");
    expect(bank!.getAttribute("aria-current")).toBe("step");
    expect(finish!.textContent).toBe("Finish");
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(back).toHaveBeenCalledOnce();
  });
});

describe("CopyButton", () => {
  it("copies, and says so for a moment", async () => {
    const user = userEvent.setup();
    render(<CopyButton text="RX-20481" aria-label="Copy the number" />);
    await user.click(screen.getByRole("button", { name: "Copy the number" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy(),
    );
    expect(await navigator.clipboard.readText()).toBe("RX-20481");
  });
});

describe("chat", () => {
  it("numbers the pages an answer is based on", () => {
    render(
      <ChatMessage
        title="Claude"
        sources={[{ title: "Hours", href: "https://example.com/hours" }]}
      >
        Closed on Mondays.
      </ChatMessage>,
    );
    const list = screen.getByRole("list", { name: "Sources" });
    const link = list.querySelector("a")!;
    expect(link.textContent).toBe("Hours");
    expect(link.target).toBe("_blank");
  });
  it("sends a suggestion, and keeps what was being typed", async () => {
    const onSubmit = vi.fn();
    const { rerender } = render(
      <ChatInput
        aria-label="Message"
        defaultValue="half a thought"
        suggestions={["What's due?"]}
        onSubmit={onSubmit}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "What's due?" }));
    expect(onSubmit.mock.calls).toEqual([["What's due?"]]);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe(
      "half a thought",
    );
    rerender(
      <ChatInput
        aria-label="Message"
        suggestions={["What's due?"]}
        isPending
        onSubmit={onSubmit}
      />,
    );
    expect(screen.queryByRole("button", { name: "What's due?" })).toBeNull();
  });
});
