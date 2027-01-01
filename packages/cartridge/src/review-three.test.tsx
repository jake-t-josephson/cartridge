// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Badge,
  ComboBox,
  FormDialog,
  ListBoxItem,
  Questionnaire,
  TextField,
} from "./index";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("FormDialog", () => {
  const open = () => {
    const onOpenChange = vi.fn();
    render(
      <FormDialog
        title="Add account"
        submitLabel="Add"
        isOpen
        onOpenChange={onOpenChange}
        onSubmit={() => {}}
      >
        <TextField label="Name" name="name" />
      </FormDialog>,
    );
    return onOpenChange;
  };
  const pressOutside = () =>
    userEvent.click(document.querySelector(".ct-dialog-overlay")!);

  it("closes on a press outside while nothing is typed", async () => {
    const onOpenChange = open();
    await pressOutside();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("keeps what was typed when someone presses outside, and still closes with Escape", async () => {
    const onOpenChange = open();
    await userEvent.type(screen.getByLabelText("Name"), "Joint");
    await pressOutside();
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByLabelText("Name"));
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

it("ComboBox says so when nothing matches", async () => {
  render(
    <ComboBox label="Merchant">
      <ListBoxItem id="a">Bakery</ListBoxItem>
    </ComboBox>,
  );
  await userEvent.type(screen.getByRole("combobox"), "zzz");
  expect(screen.getByText("Nothing matches")).toBeTruthy();
});

it("a pressable Badge cuts its words short, and leaves other content alone", () => {
  render(
    <>
      <Badge isPressable>Waits on: Paint the fence</Badge>
      <Badge isPressable aria-label="Two">
        <b>Two</b>
      </Badge>
    </>,
  );
  expect(screen.getByText(/Paint the fence/).className).toBe("ct-badge__text");
  expect(screen.getByText("Two").parentElement?.tagName).toBe("BUTTON");
});

it("Questionnaire only says sending failed on the last question", async () => {
  const report = vi.fn();
  vi.stubGlobal("reportError", report);
  render(
    <Questionnaire
      questions={[
        { id: "a", title: "First", options: [{ id: "x", label: "X" }] },
        { id: "b", title: "Second", options: [{ id: "y", label: "Y" }] },
      ]}
      onSubmit={() => Promise.reject(new Error("offline"))}
    />,
  );
  fireEvent.submit(document.querySelector("form")!);
  fireEvent.submit(document.querySelector("form")!);
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(report).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.queryByRole("alert")).toBeNull();
});
