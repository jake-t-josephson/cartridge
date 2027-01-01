// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { chartParts } from "../charts";
import { giveSizes } from "../utils/test-sizes";
import { checkScreen, fitsSoFar } from "./check";
import { Screen, type ScreenValue, defineAction, readScreen, screenParts } from "./index";

beforeAll(() => giveSizes());
afterEach(cleanup);

const run = vi.fn();
const actions = [
  defineAction({
    name: "finish_chore",
    title: "Finish chore",
    description: "Marks a chore as done.",
    input: {
      type: "object",
      properties: { chore: { type: "string" } },
      required: ["chore"],
    },
    run,
  }),
];
const rules = { parts: { ...screenParts, ...chartParts }, actions };
const trip: ScreenValue = {
  type: "Stack",
  props: { gap: "lg" },
  children: [
    {
      type: "Card",
      props: { title: 'The "lake" \\ trip 🛶' },
      children: [
        { type: "Stat", props: { label: "Left", value: "$245", isSensitive: true } },
        { type: "Meter", props: { label: "Packed", value: 72.5 } },
        { type: "Text", children: "Two bags 🧳 are\nstill open." },
        { type: "Button", props: { action: "finish_chore", input: { chore: "a" } } },
      ],
    },
    {
      type: "BarList",
      props: {
        "aria-label": "Chores",
        data: [
          { label: "Alex", value: 5 },
          { label: "Sam", value: 13 },
        ],
      },
    },
    { type: "Link", props: { href: "/trips/4" }, children: "Open the trip" },
  ],
};
const count = (node?: ScreenValue): number =>
  node
    ? 1 +
      (Array.isArray(node.children)
        ? node.children.reduce((sum, child) => sum + count(child), 0)
        : 0)
    : 0;

describe("readScreen", () => {
  it.each([
    ["plain", JSON.stringify({ screen: trip })],
    ["with lines", JSON.stringify(trip, null, 2)],
    ["with escapes", JSON.stringify(trip).replace(/🛶/g, "\\ud83d\\udef6")],
  ])("shows more and more of a screen, and never something wrong: %s", (_, text) => {
    let most = 0;
    for (let end = 0; end <= text.length; end++) {
      const soFar = fitsSoFar(readScreen(text.slice(0, end)), rules);
      if (soFar) expect(checkScreen(soFar, rules)).toEqual([]);
      expect(count(soFar)).toBeGreaterThanOrEqual(most);
      most = count(soFar);
      expect(JSON.stringify(soFar) ?? "").not.toMatch(/\\ud[89ab]/);
    }
    expect(readScreen(text)).toEqual(trip);
  });

  it.each<[string, string, unknown]>([
    [
      "half a sentence",
      '{"type":"Text","children":"On Fri',
      { type: "Text", children: "On Fri" },
    ],
    [
      "not half an address",
      '{"type":"Link","props":{"href":"/tri',
      { type: "Link", props: {} },
    ],
    [
      "not half a number",
      '{"type":"Meter","props":{"value":7',
      { type: "Meter", props: {} },
    ],
    [
      "a finished number",
      '{"type":"Meter","props":{"value":7,',
      { type: "Meter", props: { value: 7 } },
    ],
    [
      "only finished rows",
      '{"props":{"data":[{"a":1},{"a":2',
      { props: { data: [{ a: 1 }] } },
    ],
    ["not half a type", '{"type":"Sta', {}],
    ["a backslash at the end", '{"children":"a\\\\', { children: "a\\" }],
    ["half an escape", '{"children":"a\\', { children: "a" }],
  ])("keeps %s", (_, text, value) => {
    expect(readScreen(text)).toEqual(value);
  });

  it.each([
    "",
    "Sure! Here it is",
    "{a:1}",
    '{"type":"Text"} and more',
    "[1 2]",
    "nope",
    "[".repeat(5000),
  ])("gives nothing for what isn't JSON: %#", (text) => {
    expect(readScreen(text)).toBeUndefined();
  });

  it("doesn't let a name reach the prototype", () => {
    const value = readScreen('{"__proto__":{"type":"Text"},"children":"x');
    expect((value as ScreenValue).type).toBeUndefined();
    expect({}).not.toHaveProperty("type");
  });
});

describe("a screen that is still being written", () => {
  const button = () => screen.getByRole<HTMLButtonElement>("button");

  it("shows what is there, and its buttons wait", async () => {
    const text = JSON.stringify(trip);
    const upTo = text.indexOf('{"type":"BarList"') + 30;
    const { rerender } = render(
      <Screen {...rules} isPending value={readScreen(text.slice(0, upTo))} />,
    );
    expect(screen.getByText("$245")).toBeTruthy();
    expect(button().disabled).toBe(true);
    const card = screen.getByText("$245");
    rerender(<Screen {...rules} value={readScreen(text)} />);
    expect(screen.getByText("$245")).toBe(card);
    expect(button().disabled).toBe(false);
    await userEvent.click(button());
    expect(run).toHaveBeenCalledWith({ chore: "a" });
  });

  it("shows no mistake while it is being written, and the fallback once it's finished", () => {
    const wrong = {
      type: "Stack",
      children: [{ type: "Text", children: "Hi" }, { type: "Nope" }],
    };
    const { rerender } = render(
      <Screen {...rules} isPending value={wrong} fallback="The usual" />,
    );
    expect(screen.getByText("Hi")).toBeTruthy();
    rerender(<Screen {...rules} value={wrong} fallback="The usual" />);
    expect(screen.queryByText("Hi")).toBeNull();
    expect(screen.getByText("The usual")).toBeTruthy();
  });

  it("waits quietly before the first part", () => {
    const { container } = render(<Screen {...rules} isPending value={undefined} />);
    expect(container.querySelector(".ct-skeleton")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
