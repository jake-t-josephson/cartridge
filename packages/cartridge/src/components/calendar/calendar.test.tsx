// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { parseDate } from "@internationalized/date";
import { Calendar, DatePicker, DateRangePicker, UIProvider } from "../../index";

afterEach(cleanup);

const day = parseDate("2026-05-10");
const names = () =>
  screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"));

it("shows an error only while it is invalid, and reads it out", () => {
  const { rerender } = render(
    <Calendar aria-label="Day" defaultValue={day} errorMessage="Pick a weekday" />,
  );
  expect(screen.queryByText("Pick a weekday")).toBeNull();
  rerender(
    <Calendar
      aria-label="Day"
      defaultValue={day}
      errorMessage="Pick a weekday"
      isInvalid
    />,
  );
  const error = screen.getByText("Pick a weekday");
  expect(error.id).toBeTruthy();
  expect(document.querySelector(`[aria-describedby~="${error.id}"]`)).toBeTruthy();
});

it("draws every month it shows", () => {
  render(
    <Calendar aria-label="Day" defaultValue={day} visibleDuration={{ months: 2 }} />,
  );
  expect(screen.getAllByRole("grid")).toHaveLength(2);
  expect(screen.getAllByRole("button", { name: /June 20/ })).toHaveLength(1);
});

it("names its buttons in the language of the provider", () => {
  render(
    <UIProvider locale="de-DE">
      <Calendar aria-label="Tag" defaultValue={day} />
      <DatePicker label="Tag" />
      <DateRangePicker label="Reise" />
    </UIProvider>,
  );
  expect(names()).toEqual(expect.arrayContaining(["Zurück", "Weiter", "Kalender"]));
  expect(names().filter((name) => /month|calendar/.test(name ?? ""))).toEqual([]);
});
