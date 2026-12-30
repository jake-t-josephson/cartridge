// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SwipeView } from "./swipe-view";

afterEach(cleanup);

function open() {
  const [onPrevious, onNext] = [vi.fn(), vi.fn()];
  render(
    <SwipeView
      previousLabel="Previous week"
      nextLabel="Next week"
      {...{ onPrevious, onNext }}
    >
      <p>This week</p>
    </SwipeView>,
  );
  const swipe = (x: number, y: number) => {
    const page = screen.getByText("This week");
    const at = (clientX: number, clientY: number) => ({
      touches: [{ clientX, clientY }],
    });
    fireEvent.touchStart(page, at(500, 300));
    fireEvent.touchMove(page, at(500 + x / 2, 300 + y / 2));
    fireEvent.touchMove(page, at(500 + x, 300 + y));
    fireEvent.touchEnd(page, { touches: [] });
  };
  return { onPrevious, onNext, swipe };
}

it("goes both ways, and leaves scrolling alone", async () => {
  const { onPrevious, onNext, swipe } = open();
  swipe(20, 400);
  swipe(-20, 5);
  await new Promise((done) => setTimeout(done, 10));
  expect(onPrevious.mock.calls.length + onNext.mock.calls.length).toBe(0);
  swipe(-400, 20);
  await waitFor(() => expect(onNext).toHaveBeenCalledOnce());
  await new Promise((done) => setTimeout(done, 10));
  swipe(400, 20);
  await waitFor(() => expect(onPrevious).toHaveBeenCalledOnce());
});

it("stays put at the end, and leaves a chart its own drag", async () => {
  const onNext = vi.fn();
  const { container } = render(
    <SwipeView nextLabel="Budgeting" onNext={onNext}>
      <p>Home</p>
      <p style={{ touchAction: "pan-y" }}>Chart</p>
    </SwipeView>,
  );
  const swipe = (name: string, x: number) => {
    const from = screen.getByText(name);
    fireEvent.touchStart(from, { touches: [{ clientX: 500, clientY: 300 }] });
    fireEvent.touchMove(from, { touches: [{ clientX: 500 + x, clientY: 300 }] });
    fireEvent.touchEnd(from, { touches: [] });
  };
  swipe("Home", 400);
  await new Promise((done) => setTimeout(done, 10));
  swipe("Chart", -400);
  await new Promise((done) => setTimeout(done, 10));
  expect(onNext).not.toHaveBeenCalled();
  expect(container.querySelectorAll("button")).toHaveLength(1);
  swipe("Home", -400);
  await waitFor(() => expect(onNext).toHaveBeenCalledOnce());
});

it("has buttons for those who can't swipe", async () => {
  const { onPrevious, onNext } = open();
  await userEvent.click(screen.getByRole("button", { name: "Previous week" }));
  await userEvent.click(screen.getByRole("button", { name: "Next week" }));
  expect(onPrevious).toHaveBeenCalledOnce();
  expect(onNext).toHaveBeenCalledOnce();
});

it("still swipes after a change that failed, and reports it", async () => {
  const reported = vi.fn((event: ErrorEvent) => event.preventDefault());
  window.addEventListener("error", reported);
  const onNext = vi.fn(() => {
    throw new Error("no");
  });
  render(
    <SwipeView id="week" data-testid="week" nextLabel="Next" onNext={onNext}>
      <p>Home</p>
    </SwipeView>,
  );
  expect(screen.getByTestId("week").id).toBe("week");
  const from = screen.getByText("Home");
  for (const times of [1, 2]) {
    fireEvent.touchStart(from, { touches: [{ clientX: 500, clientY: 300 }] });
    fireEvent.touchMove(from, { touches: [{ clientX: 100, clientY: 300 }] });
    fireEvent.touchEnd(from, { touches: [] });
    await waitFor(() => expect(onNext).toHaveBeenCalledTimes(times));
    await new Promise((done) => setTimeout(done, 10));
  }
  expect(reported).toHaveBeenCalledTimes(2);
  window.removeEventListener("error", reported);
});
