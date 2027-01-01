// @vitest-environment jsdom
import { parseDate } from "@internationalized/date";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatInput, DatePicker, DateRangePicker, SplitView } from "./index";

afterEach(cleanup);

const clear = () => screen.queryByRole("button", { name: /^Clear/ });

describe("allowsEmpty", () => {
  it("empties a date and puts the cursor back in it", async () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        label="Due"
        allowsEmpty
        defaultValue={parseDate("2027-01-05")}
        onChange={onChange}
      />,
    );
    await userEvent.click(clear()!);
    expect(onChange).toHaveBeenCalledWith(null);
    expect(clear()).toBeNull();
    expect(document.activeElement?.getAttribute("role")).toBe("spinbutton");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("empties a start and end", async () => {
    const onChange = vi.fn();
    render(
      <DateRangePicker
        label="Trip"
        allowsEmpty
        defaultValue={{ start: parseDate("2027-01-05"), end: parseDate("2027-01-09") }}
        onChange={onChange}
      />,
    );
    await userEvent.click(clear()!);
    expect(onChange).toHaveBeenCalledWith(null);
    expect(clear()).toBeNull();
  });

  it("shows no button without it, or without a date", () => {
    render(
      <>
        <DatePicker label="Due" defaultValue={parseDate("2027-01-05")} />
        <DatePicker label="Start" allowsEmpty />
      </>,
    );
    expect(clear()).toBeNull();
  });

  it("sends a message without text", async () => {
    const onSubmit = vi.fn();
    const { rerender } = render(<ChatInput aria-label="Message" onSubmit={onSubmit} />);
    const send = () => screen.getByRole<HTMLButtonElement>("button", { name: "Send" });
    expect(send().disabled).toBe(true);
    rerender(<ChatInput aria-label="Message" onSubmit={onSubmit} allowsEmpty />);
    await userEvent.click(send());
    expect(onSubmit).toHaveBeenCalledWith("");
  });
});

it("SplitView marks the part a phone shows", () => {
  const { container } = render(
    <SplitView aria-label="Width" phonePart="end">
      <p>List</p>
      <p>Mail</p>
    </SplitView>,
  );
  expect(container.firstElementChild?.getAttribute("data-phone-part")).toBe("end");
});
