// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { chartParts } from "../charts";
import { UIProvider } from "../provider/ui-provider";
import { giveSizes } from "../utils/test-sizes";
import {
  Screen,
  type ScreenValue,
  actionTools,
  checkInput,
  checkScreen,
  defineAction,
  definePart,
  readScreen,
  screenParts,
  screenSchema,
} from "./index";

beforeAll(() => giveSizes());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const chore = {
  type: "object",
  properties: { chore: { type: "string", minLength: 1 }, times: { type: "integer" } },
  required: ["chore"],
} as const;
const finish = (run: (input: { chore: string; times?: number }) => unknown) =>
  defineAction({
    name: "finish_chore",
    title: "Finish chore",
    description: "Marks a chore as done.",
    input: chore,
    run,
  });
const actions = [finish(() => undefined)];
const parts = { ...screenParts, ...chartParts };
const problems = (value: unknown) => checkScreen(value, { parts, actions });

describe("checkScreen", () => {
  it("is happy with a screen that fits", () => {
    expect(
      problems({
        type: "Section",
        props: { title: "Today" },
        children: [
          { type: "Stat", props: { label: "Left", value: "$4" } },
          { type: "Link", props: { href: "/trips/4?day=2#top" }, children: "Trip" },
          { type: "Button", props: { action: "finish_chore", input: { chore: "a" } } },
        ],
      }),
    ).toEqual([]);
  });

  it.each<[string, unknown, RegExp]>([
    ["nothing", null, /needs a type/],
    ["a list", [], /needs a type/],
    ["an unknown part", { type: "Iframe" }, /doesn't exist here\. Use Stack/],
    ["a built-in name", { type: "constructor" }, /doesn't exist here/],
    [
      "a style",
      { type: "Text", props: { style: {} }, children: "a" },
      /doesn't take style/,
    ],
    [
      "__proto__",
      JSON.parse('{"type":"Badge","props":{"__proto__":1},"children":"a"}'),
      /doesn't take __proto__/,
    ],
    ["a missing prop", { type: "Stat", props: { label: "a" } }, /needs value/],
    [
      "a wrong word",
      { type: "Badge", props: { tone: "red" }, children: "a" },
      /one of neutral/,
    ],
    [
      "props beside props",
      { type: "Text", tone: "info", children: "a" },
      /puts tone outside props/,
    ],
    ["no words", { type: "Text", children: " " }, /needs words/],
    ["words for parts", { type: "Card", children: "a" }, /needs a list of parts/],
    [
      "children it can't hold",
      { type: "EmptyState", props: { title: "a" }, children: [] },
      /takes no children/,
    ],
    ["an unknown action", { type: "Button", props: { action: "pay" } }, /finish_chore/],
    [
      "a wrong input",
      { type: "Button", props: { action: "finish_chore", input: {} } },
      /needs chore/,
    ],
    [
      "its own button words",
      {
        type: "Button",
        props: { action: "finish_chore", input: { chore: "a" } },
        children: "Close",
      },
      /the action names it/,
    ],
    [
      "an empty chart",
      { type: "BarList", props: { "aria-label": "a", data: [] } },
      /at least 1/,
    ],
    [
      "a date that isn't one",
      {
        type: "LineChart",
        props: {
          "aria-label": "a",
          data: [
            { date: "2027-02-30", value: 1 },
            { date: "2027-03-01", value: 1 },
          ],
        },
      },
      /has to be a date/,
    ],
  ])("refuses %s", (_name, value, problem) => {
    expect(problems(value).join("\n")).toMatch(problem);
  });

  it.each([
    "https://a.com",
    "//a.com",
    "/\\a.com",
    "/\t/a.com",
    "javascript:alert(1)",
    " /a",
    "trips",
  ])("refuses the address %j", (href) => {
    expect(problems({ type: "Link", props: { href }, children: "a" })).toHaveLength(1);
  });

  it("stops at too many parts, and too deep ones", () => {
    const text = { type: "Text", children: "a" };
    expect(
      problems({ type: "Stack", children: Array.from({ length: 5000 }, () => text) }),
    ).toEqual(["A screen has at most 300 parts."]);
    let deep: ScreenValue = { type: "Stack", children: [] };
    for (let i = 0; i < 5000; i++) deep = { type: "Stack", children: [deep] };
    expect(problems(deep).join()).toMatch(/parts deep/);
  });
});

describe("screenSchema", () => {
  it("names every part and action, and refuses the rest", () => {
    const schema = screenSchema({ parts: { Text: screenParts.Text! }, actions });
    expect(schema.$defs.part.anyOf.map(({ properties }) => properties.type)).toEqual([
      { const: "Text" },
      { const: "Button" },
    ]);
    expect(JSON.stringify(schema)).not.toContain('"format":"path"');
    expect(schema.$defs.part.anyOf.every((p) => !p.additionalProperties)).toBe(true);
  });
});

describe("actions", () => {
  it("become tools that check what an agent sends", async () => {
    const run = vi.fn((input: { chore: string }) => `did ${input.chore}`);
    const [tool] = actionTools([finish(run)]);
    expect(tool).toMatchObject({
      name: "finish_chore",
      inputSchema: { required: ["chore"], additionalProperties: false },
      annotations: { destructiveHint: false },
    });
    await expect(tool!.run({ chore: "plants" })).resolves.toBe("did plants");
    await expect(tool!.run({ chore: 4 })).rejects.toThrow("has to be words");
    await expect(tool!.run({ chore: "a", other: 1 })).rejects.toThrow(
      "doesn't take other",
    );
    await expect(tool!.run(null)).rejects.toThrow("has to be an object");
    expect(run).toHaveBeenCalledTimes(1);
  });
  it("say what is wrong with an input", () => {
    expect(checkInput(actions[0]!, { chore: "", times: 1.5 })).toEqual([
      "The input.chore is empty.",
      "The input.times has to be a whole number.",
    ]);
  });
  it("need a plain name", () => {
    expect(() =>
      defineAction({
        name: "Finish chore",
        title: "a",
        description: "a",
        input: chore,
        run: () => undefined,
      }),
    ).toThrow();
  });
});

describe("Screen", () => {
  const button = {
    type: "Button",
    props: { action: "finish_chore", input: { chore: "plants" } },
  };

  it("draws every part", () => {
    const error = vi.spyOn(console, "error");
    const data = [
      { label: "Jan", value: 1 },
      { label: "Jan", value: 2 },
    ];
    const value = {
      type: "Stack",
      children: [
        { type: "Grid", children: [{ type: "Badge", children: "New" }] },
        {
          type: "Card",
          props: { title: "Box" },
          children: [{ type: "Alert", children: "Careful" }],
        },
        { type: "Markdown", children: "**Bold**" },
        {
          type: "Meter",
          props: { label: "Goal", value: 3, maxValue: 5, valueLabel: "3 of 5" },
        },
        {
          type: "DescriptionList",
          props: { items: [{ label: "Color", value: "White" }] },
        },
        {
          type: "GridList",
          props: {
            "aria-label": "Trips",
            items: [{ title: "Lake", detail: "May", href: "/lake" }],
          },
        },
        { type: "EmptyState", props: { title: "Nothing" } },
        { type: "BarList", props: { "aria-label": "Bars", data } },
        { type: "BarChart", props: { "aria-label": "Columns", data } },
        { type: "DonutChart", props: { "aria-label": "Ring", data } },
        {
          type: "LineChart",
          props: {
            "aria-label": "Line",
            data: [
              { date: "2027-01-02", value: 1 },
              { date: "2027-01-01", value: -2 },
            ],
          },
        },
      ],
    };
    expect(problems(value)).toEqual([]);
    render(<Screen parts={parts} value={value} />);
    expect(screen.getByRole("row", { name: "Lake" }).getAttribute("data-href")).toBe(
      "/lake",
    );
    expect(screen.getByText("Bold").tagName).toBe("STRONG");
    expect(error).not.toHaveBeenCalled();
  });

  it("shows the fallback instead of a screen with a mistake", () => {
    const value = {
      type: "Stack",
      children: [{ type: "Text", children: "Hi" }, { type: "Nope" }],
    };
    const { rerender } = render(<Screen parts={parts} value={value} fallback="Usual" />);
    expect(screen.getByText("Usual")).toBeTruthy();
    expect(screen.queryByText("Hi")).toBeNull();
    rerender(
      <UIProvider strings={{ screenFailed: "Kaputt" }}>
        <Screen parts={parts} value={value} />
      </UIProvider>,
    );
    expect(screen.getByText("Kaputt")).toBeTruthy();
  });

  it("gives a part its props and nothing more", () => {
    const own = definePart({
      description: "a",
      props: {
        type: "object",
        properties: { unit: { type: "string", enum: ["C", "F"] } },
      },
      render: ({ unit = "C" }) => `in ${unit}`,
    });
    render(<Screen parts={{ Own: own }} value={{ type: "Own", props: { unit: "F" } }} />);
    expect(screen.getByText("in F")).toBeTruthy();
  });

  it("runs an action from a button with the action's own words, and says when it failed", async () => {
    vi.stubGlobal("reportError", vi.fn());
    const run = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(1);
    render(<Screen parts={{}} actions={[finish(run)]} value={button} />);
    await userEvent.click(screen.getByRole("button", { name: "Finish chore" }));
    expect(run).toHaveBeenCalledWith({ chore: "plants" });
    expect(await screen.findByText(/didn’t work/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Finish chore" }));
    await waitFor(() => expect(screen.queryByText(/didn’t work/)).toBeNull());
    vi.unstubAllGlobals();
  });

  it("names the input on the button, and falls back to the title", async () => {
    const move = defineAction({
      name: "finish_chore",
      title: "Finish chore",
      formatTitle: ({ chore }) => {
        if (chore === "broken") throw new Error("no such chore");
        return { plants: "Finish “Plants”", trash: "Finish “Trash”" }[chore];
      },
      description: "Marks a chore as done.",
      tone: "danger",
      input: chore,
      run: () => undefined,
    });
    const value = {
      type: "Stack",
      children: ["plants", "trash", "unknown", "broken"].map((name) => ({
        type: "Button",
        props: { action: "finish_chore", input: { chore: name } },
      })),
    };
    render(<Screen parts={parts} actions={[move]} value={value} />);
    expect(screen.getAllByRole("button").map((one) => one.textContent)).toEqual([
      "Finish “Plants”",
      "Finish “Trash”",
      "Finish chore",
      "Finish chore",
    ]);
    await userEvent.click(screen.getByRole("button", { name: "Finish “Plants”" }));
    expect(screen.getByRole("alertdialog", { name: "Finish “Plants”" })).toBeTruthy();
  });

  it("writes money in charts with its sign, and hides it", () => {
    const chart = (props: object) => ({
      type: "BarList",
      props: { "aria-label": "Bars", data: [{ label: "Rent", value: 1500 }], ...props },
    });
    const draw = (props: object) => (
      <UIProvider locale="en-US">
        <Screen parts={parts} value={chart(props)} />
      </UIProvider>
    );
    const { container, rerender } = render(draw({ currency: "USD" }));
    expect(screen.getByText("$1,500")).toBeTruthy();
    expect(container.querySelector("[data-sensitive]")).toBeTruthy();
    rerender(draw({ currency: "USD", data: [{ label: "Rent", value: 7.5 }] }));
    expect(screen.getByText("$7.50")).toBeTruthy();
    rerender(draw({}));
    expect(screen.getByText("1,500")).toBeTruthy();
    expect(container.querySelector("[data-sensitive]")).toBeNull();
    expect(problems(chart({ currency: "dollars" }))[0]).toMatch(/such as "USD"/);
  });

  it("keeps amounts hidden until the agent has said whether they are private", () => {
    const text = '{"type":"Stat","props":{"label":"Rent","value":"$1,500"';
    const draw = (written: string, isPending: boolean) => (
      <Screen parts={parts} value={readScreen(written)} isPending={isPending} />
    );
    const { container, rerender } = render(draw(text, true));
    expect(screen.getByText("$1,500")).toBeTruthy();
    expect(container.querySelector("[data-sensitive]")).toBeTruthy();
    rerender(draw(`${text},"isSensitive":false}`, true));
    expect(container.querySelector("[data-sensitive]")).toBeNull();
    rerender(draw(`${text}}}`, false));
    expect(container.querySelector("[data-sensitive]")).toBeNull();
  });

  it("asks before something that can't be taken back", async () => {
    const run = vi.fn();
    const remove = { ...finish(run), tone: "danger" as const };
    render(<Screen parts={{}} actions={[remove]} value={button} />);
    await userEvent.click(screen.getByRole("button", { name: "Finish chore" }));
    expect(run).not.toHaveBeenCalled();
    expect(screen.getByRole("alertdialog").textContent).toContain(
      "Marks a chore as done.",
    );
    await userEvent.click(screen.getByRole("button", { name: "Finish chore" }));
    expect(run).toHaveBeenCalledTimes(1);
  });
});
