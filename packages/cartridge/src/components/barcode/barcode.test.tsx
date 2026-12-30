// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Barcode } from "./barcode";
import { code128 } from "./code128";

afterEach(cleanup);
const modules = (value: string) => code128(value)!.reduce((sum, w) => sum + w, 0);

describe("Barcode", () => {
  it("shows the bars and the value", () => {
    render(<Barcode aria-label="Gym pass" value="123456789" />);
    expect(screen.getByRole("img", { name: "Gym pass barcode" })).toBeTruthy();
    expect(screen.getByText("123456789")).toBeTruthy();
  });
  it("says what the value is called", () => {
    render(<Barcode aria-label="Gym pass" value="1234" valueLabel="Client ID" />);
    expect(screen.getByText("Client ID: 1234")).toBeTruthy();
  });
  it("packs digits in pairs, with 11 units for each sign and 13 for the last", () => {
    expect(modules("1234")).toBe(11 * 4 + 13);
    expect(modules("12345")).toBe(11 * 6 + 13);
    expect(modules("AB")).toBe(11 * 4 + 13);
  });
  it("writes only the value when it can't be drawn", () => {
    render(<Barcode aria-label="Gym pass" value="é" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("é")).toBeTruthy();
  });
});
