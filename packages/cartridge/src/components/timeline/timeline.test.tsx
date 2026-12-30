// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { UIProvider } from "../../provider/ui-provider";
import { Timeline } from "./timeline";

afterEach(cleanup);

const items = [
  {
    id: "a",
    title: "Race",
    startDate: "2027-01-01",
    endDate: "2027-01-31",
    detail: "2 of 4 done",
    value: 50,
    href: "#race",
    marks: [{ id: "m", title: "Run a mile", date: "2027-01-16" }],
  },
  { id: "b", title: "Garden", startDate: "2027-02-15" },
];
const bars = () => [...document.querySelectorAll<HTMLElement>(".ct-timeline__bar")];

it("says when each one runs and what matters on the way", () => {
  render(<Timeline aria-label="Projects" today="2027-01-10" items={items} />);
  const [race, garden] = within(
    screen.getByRole("list", { name: "Projects" }),
  ).getAllByRole("listitem");
  expect(within(race!).getByRole("link", { name: "Race" })).toBeTruthy();
  expect(race!.textContent).toContain("Jan 1 to Jan 31 · 2 of 4 done");
  expect(within(race!).getByRole("img", { name: "Run a mile, Jan 16" })).toBeTruthy();
  expect(garden!.textContent).toContain("From Feb 15");
});

it("puts bars where their days are, over whole months", () => {
  render(<Timeline aria-label="Projects" today="2027-01-10" items={items} />);
  const [race, garden] = bars();
  expect(race!.style.insetInlineStart).toBe("0%");
  expect(race!.style.insetInlineEnd).toMatch(/52\.54|47\.45/);
  expect(race!.style.getPropertyValue("--ct-fill")).toBe("50%");
  expect(garden!.dataset.open).toBe("true");
});

it("keeps today in view and names at most six months", () => {
  render(
    <Timeline
      aria-label="Projects"
      today="2029-06-01"
      items={[{ id: "a", title: "Long", startDate: "2027-01-01", endDate: "2027-02-01" }]}
    />,
  );
  expect(document.querySelectorAll(".ct-timeline__month").length).toBeLessThanOrEqual(6);
  const line = document.querySelector<HTMLElement>(".ct-timeline__today")!;
  expect(parseFloat(line.style.insetInlineStart)).toBeLessThan(100);
});

it("draws nothing broken when there's nothing, or an end before the start", () => {
  render(<Timeline aria-label="Projects" today="2027-01-10" items={[]} />);
  expect(screen.queryAllByRole("listitem")).toEqual([]);
  cleanup();
  render(
    <Timeline
      aria-label="Projects"
      today="2027-01-10"
      items={[{ id: "a", title: "Odd", startDate: "2027-01-10", endDate: "2027-01-01" }]}
    />,
  );
  expect(screen.getByRole("listitem").textContent).toContain("Jan 10 to Jan 10");
});

it("writes days in the app's language, and says how much is done", () => {
  render(
    <UIProvider locale="de-DE">
      <Timeline aria-label="Projekte" today="2027-01-10" items={items} />
    </UIProvider>,
  );
  expect(screen.getAllByRole("listitem")[0]!.textContent).toContain("31. Jan");
  expect(screen.getAllByRole("listitem")[0]!.textContent).toMatch(/50\s%/);
});
