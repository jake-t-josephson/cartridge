// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Pagination } from "./index";

afterEach(cleanup);

it("keeps the focus when the last page turns its button off", async () => {
  render(<Pagination defaultValue={2} totalPages={3} />);
  screen.getByRole("button", { name: "Next page" }).focus();
  await userEvent.keyboard("{Enter}");
  await waitFor(() =>
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 3" })),
  );
});

it("goes from the last page there is when the current one is gone", async () => {
  const onChange = vi.fn();
  render(<Pagination value={9} totalPages={3} onChange={onChange} />);
  expect(
    screen.getByRole("button", { name: "Page 3" }).getAttribute("aria-current"),
  ).toBe("page");
  await userEvent.click(screen.getByRole("button", { name: "Previous page" }));
  expect(onChange).toHaveBeenCalledWith(2);
});

it("takes its words in another language", () => {
  render(
    <Pagination
      totalPages={2}
      previousLabel="Zurück"
      nextLabel="Weiter"
      formatPage={(page) => `Seite ${page}`}
    />,
  );
  expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual([
    "Zurück",
    "Seite 1",
    "Seite 2",
    "Weiter",
  ]);
});
