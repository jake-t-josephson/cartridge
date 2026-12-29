// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TitleField } from "./title-field";

afterEach(cleanup);

it("stays one line of text, and Enter goes on", async () => {
  const [onChange, onSubmit] = [vi.fn(), vi.fn()];
  render(<TitleField aria-label="Title" onChange={onChange} onSubmit={onSubmit} />);
  const field = screen.getByRole("textbox", { name: "Title" });
  await userEvent.type(field, "Plan{Enter}");
  expect(onSubmit).toHaveBeenCalledTimes(1);
  await userEvent.clear(field);
  await userEvent.paste("Two\nlines");
  expect(onChange).toHaveBeenLastCalledWith("Two lines");
});
