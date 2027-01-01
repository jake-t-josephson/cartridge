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

it("says what to fix", () => {
  render(<TitleField aria-label="Title" isInvalid errorMessage="Already taken" />);
  const field = screen.getByRole("textbox");
  const ids = field.getAttribute("aria-describedby")!.split(" ");
  expect(
    ids.some((id) => document.getElementById(id)?.textContent === "Already taken"),
  ).toBe(true);
});

it("stays one line when lines are pasted, and says why it can't be saved", async () => {
  const { container } = render(
    <form>
      <TitleField aria-label="Title" isRequired />
      <button type="submit">Save</button>
      <button type="reset">Undo</button>
    </form>,
  );
  await userEvent.click(screen.getByText("Save"));
  expect(container.querySelector(".ct-field__error")?.textContent).toBeTruthy();
  const title = screen.getByRole<HTMLTextAreaElement>("textbox");
  await userEvent.click(title);
  await userEvent.paste("Weekend\nplans");
  expect(title.value).toBe("Weekend plans");
  await userEvent.click(screen.getByText("Undo"));
  expect(title.value).toBe("");
});
