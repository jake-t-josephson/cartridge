import { expect, it } from "vitest";
import { chartParts } from "../src/charts";
import { checkScreen, screenParts } from "../src/screen";
import { actions, requests } from "./requests.mjs";
import { WEIGHTS, score, screenIn } from "./score.mjs";

const rules = { parts: { ...screenParts, ...chartParts }, actions };
const pick = (id) => requests.find((request) => request.id === id);
const grade = (id, screen) => score(pick(id), screen, checkScreen(screen, rules));
const answers = import.meta.glob("./answers/*.json", {
  eager: true,
  import: "default",
});
const stat = (props) => ({
  type: "Stat",
  props: { label: "Left of $600", value: "$168", isSensitive: true, ...props },
});

it("adds up to 100", () => {
  expect(Object.values(WEIGHTS).reduce((sum, one) => sum + one, 0)).toBe(100);
  expect(grade("groceries-left", stat({})).total).toBe(100);
});

it("takes points off for what people would notice", () => {
  expect(grade("groceries-left", stat({ value: "$169" })).notes).toEqual([
    "missing $168",
    "numbers from nowhere: 169",
  ]);
  expect(grade("groceries-left", stat({ isSensitive: false })).notes).toEqual([
    "money that can't be hidden",
  ]);
  expect(grade("groceries-left", { type: "Nope" }).total).toBe(0);
  const words = { type: "Text", children: "Water the plants, last done Dec 21" };
  expect(grade("finish-plants", words).notes).toEqual(["0 buttons, 0 of 1 wanted"]);
});

it("still draws every saved answer that was fine when it was written", () => {
  const broken = Object.entries(answers).flatMap(([file, screens]) =>
    requests
      .filter(({ id }) => checkScreen(screenIn(screens[id]), rules).length > 0)
      .map(({ id }) => `${file} ${id}`),
  );
  expect(broken).toMatchInlineSnapshot(`[]`);
});
