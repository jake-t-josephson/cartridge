import { describe, expect, it } from "vitest";
// @ts-expect-error a plain script without types
import * as colors from "../../scripts/colors.mjs";

interface Options { cartridge: string; theme: string; isColorBlind: boolean }
interface Check { name: string; value: number; min: number }

// If one fails, change the colour, not the minimum.
describe("colours", () => {
  it.each(colors.combinations as Options[])("$cartridge $theme, colour-blind: $isColorBlind", (options) => {
    const failed = (colors.checks(options) as Check[]).filter((c) => c.value < c.min);
    expect(failed.map((c) => `${c.name}: ${c.value.toFixed(2)}, needs ${c.min}`)).toEqual([]);
  });
});
