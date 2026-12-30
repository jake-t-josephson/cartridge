// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CreditCard } from "./credit-card";

afterEach(cleanup);

describe("CreditCard", () => {
  it("says which card it is, and reads the digits out plainly", () => {
    render(<CreditCard title="Travel" lastDigits="1881" network="Visa" />);
    expect(screen.getByText("Travel")).toBeTruthy();
    expect(screen.getByText("Visa")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Ends in 1881" })).toBeTruthy();
  });
  it("leaves out what it doesn't know", () => {
    const { container } = render(<CreditCard title="Travel" lastDigits={null} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector(".ct-credit-card__small")).toBeNull();
  });
});
