// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Reader, ReaderBlock, ReaderPart, type ReaderProps } from "./index";

afterEach(cleanup);

const words = (text: string) =>
  [...document.querySelectorAll(".ct-reader__words")].find((e) =>
    e.textContent.includes(text),
  )!;

const show = (props: Partial<ReaderProps> = {}, detail?: React.ReactNode) =>
  render(
    <Reader aria-label="Chapter" selectionMode="multiple" {...props}>
      <ReaderBlock title="The harbor">
        <ReaderPart id="1" label="1" detail={detail}>
          Boats left.
        </ReaderPart>
        <ReaderPart id="2" label="2" color="var(--ct-chart-3)">
          Nobody waved,
        </ReaderPart>
      </ReaderBlock>
      <ReaderBlock indent={1}>
        <ReaderPart id="2">not even once.</ReaderPart>
        <ReaderPart id="3" label="3">
          Night fell.
        </ReaderPart>
      </ReaderBlock>
    </Reader>,
  );

it("reads as an article with a heading, and marks what is highlighted", () => {
  show();
  expect(screen.getByRole("article", { name: "Chapter" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "The harbor" })).toBeTruthy();
  expect(words("Nobody waved,").tagName).toBe("MARK");
  expect(words("Boats left.").tagName).toBe("SPAN");
});

it("never leaves a number alone at the end of a line", () => {
  show();
  expect(screen.getByRole("button", { name: "1" }).parentElement!.textContent).toBe(
    "1Boats",
  );
});

it("picks a part by its words, also where it goes on", async () => {
  const change = vi.fn();
  show({ onSelectionChange: change });
  await userEvent.click(words("not even once."));
  expect([...change.mock.lastCall![0]]).toEqual(["2"]);
  const two = screen.getByRole("button", { name: "2", pressed: true });
  await userEvent.click(words("Boats left."));
  expect([...change.mock.lastCall![0]]).toEqual(["2", "1"]);
  await userEvent.click(two);
  expect([...change.mock.lastCall![0]]).toEqual(["1"]);
});

it("keeps one with single, and follows selectedKeys when you hold them", async () => {
  const change = vi.fn();
  show({ selectionMode: "single", selectedKeys: ["1"], onSelectionChange: change });
  await userEvent.click(words("Night fell."));
  expect([...change.mock.lastCall![0]]).toEqual(["3"]);
  expect(screen.getByRole("button", { name: "1", pressed: true })).toBeTruthy();
});

it("goes from one part to the next with the arrow keys", async () => {
  const change = vi.fn();
  show({ onSelectionChange: change });
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}{ArrowDown}");
  expect(document.activeElement?.textContent).toBe("3");
  await userEvent.keyboard("{Home}{Enter}");
  expect([...change.mock.lastCall![0]]).toEqual(["1"]);
  await userEvent.tab();
  expect(document.activeElement).toBe(document.body);
});

it("leaves a button inside, and text being copied, alone", async () => {
  const change = vi.fn();
  const open = vi.fn();
  show({ onSelectionChange: change }, <button onClick={open}>Note</button>);
  await userEvent.click(screen.getByRole("button", { name: "Note" }));
  expect(open).toHaveBeenCalled();
  vi.spyOn(window, "getSelection").mockReturnValue({ type: "Range" } as Selection);
  fireEvent.click(words("Night fell."));
  expect(change).not.toHaveBeenCalled();
  vi.restoreAllMocks();
});

it("only shows the text without selectionMode", async () => {
  const change = vi.fn();
  show({ selectionMode: undefined, onSelectionChange: change });
  await userEvent.click(words("Boats left."));
  expect(change).not.toHaveBeenCalled();
  expect(screen.queryByRole("button")).toBeNull();
});

it("marks the block that is read aloud", () => {
  const story = (now: number) => (
    <Reader aria-label="Story">
      <ReaderBlock isCurrent={now === 0}>Boats left.</ReaderBlock>
      <ReaderBlock isCurrent={now === 1}>Night fell.</ReaderBlock>
    </Reader>
  );
  const current = () => document.querySelector("[aria-current]")?.textContent;
  const { rerender } = render(story(0));
  expect(current()).toBe("Boats left.");
  rerender(story(1));
  expect(current()).toBe("Night fell.");
  expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
});
