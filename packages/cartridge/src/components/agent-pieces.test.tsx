// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Attachment,
  OneTimeCodeField,
  Questionnaire,
  SplitView,
  UIProvider,
} from "../index";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const button = (name: string | RegExp) => screen.getByRole("button", { name });

describe("SplitView", () => {
  const show = (props: Partial<Parameters<typeof SplitView>[0]> = {}) =>
    render(
      <SplitView aria-label="Width of the list" {...props}>
        <p>List</p>
        <p>Page</p>
      </SplitView>,
    );
  const line = () => screen.getByRole("slider", { name: "Width of the list" });

  it("moves with the keys, and stays within its limits", async () => {
    const change = vi.fn();
    const end = vi.fn();
    show({
      defaultValue: 30,
      minValue: 25,
      maxValue: 60,
      onChange: change,
      onChangeEnd: end,
    });
    line().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(line().getAttribute("aria-valuenow")).toBe("32");
    await userEvent.keyboard("{ArrowLeft>5/}");
    expect(line().getAttribute("aria-valuenow")).toBe("25");
    await userEvent.keyboard("{End}");
    expect(change).toHaveBeenLastCalledWith(60);
    expect(end).toHaveBeenLastCalledWith(60);
    fireEvent.doubleClick(line());
    expect(line().getAttribute("aria-valuenow")).toBe("30");
  });
  it("follows a drag, and says once where it ended", () => {
    const end = vi.fn();
    show({ onChangeEnd: end });
    line().parentElement!.getBoundingClientRect = () =>
      ({ left: 100, top: 0, width: 400, height: 100 }) as DOMRect;
    fireEvent.pointerMove(line(), { clientX: 200 });
    expect(line().getAttribute("aria-valuenow")).toBe("50");
    fireEvent.pointerDown(line(), { button: 0, pointerId: 1 });
    fireEvent.pointerMove(line(), { clientX: 200 });
    fireEvent.pointerMove(line(), { clientX: 260 });
    fireEvent.pointerUp(line());
    expect(line().getAttribute("aria-valuenow")).toBe("40");
    expect(end.mock.calls).toEqual([[40]]);
  });
  it("goes the other way in a language that reads from the right", async () => {
    render(
      <UIProvider locale="ar-EG">
        <SplitView aria-label="Width of the list">
          <p>1</p>
          <p>2</p>
        </SplitView>
      </UIProvider>,
    );
    line().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(line().getAttribute("aria-valuenow")).toBe("48");
  });
  it("leaves the value to you when you hold it", async () => {
    const change = vi.fn();
    show({ value: 40, onChange: change });
    line().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(change).toHaveBeenCalledWith(42);
    expect(line().getAttribute("aria-valuenow")).toBe("40");
  });
});

describe("OneTimeCodeField", () => {
  const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Code" });

  it("takes a pasted code with spaces or dashes, and says when it is complete", async () => {
    const complete = vi.fn();
    render(<OneTimeCodeField label="Code" onComplete={complete} />);
    field().focus();
    await userEvent.paste(" 123-4 56 ");
    expect(field().value).toBe("123456");
    expect(complete.mock.calls).toEqual([["123456"]]);
    await userEvent.keyboard("7");
    expect(field().value).toBe("123456");
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it("only takes numbers, or letters as capitals", async () => {
    const { rerender } = render(<OneTimeCodeField label="Code" length={4} />);
    await userEvent.type(field(), "1a2");
    expect(field().value).toBe("12");
    expect(field().inputMode).toBe("numeric");
    expect(field().autocomplete).toBe("one-time-code");
    rerender(<OneTimeCodeField key="b" label="Code" length={4} allowsLetters />);
    await userEvent.type(field(), "a1-b");
    expect(field().value).toBe("A1B");
  });
  it("shows what's wrong, and goes back to empty when you hold it", () => {
    const { rerender } = render(
      <OneTimeCodeField
        label="Code"
        value="123456"
        isInvalid
        errorMessage="Wrong code"
      />,
    );
    expect(screen.getByText("Wrong code")).toBeTruthy();
    expect(field().getAttribute("aria-invalid")).toBe("true");
    rerender(<OneTimeCodeField label="Code" value="" />);
    expect(field().value).toBe("");
  });
});

describe("Attachment", () => {
  it("opens in a new tab once it is sent, not before", () => {
    const { rerender } = render(
      <Attachment title="a.pdf" href="/a.pdf" isPending value={40} />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("progressbar", { name: "a.pdf" }).ariaValueNow).toBe("40");
    expect(screen.getByRole("group", { name: "a.pdf" }).getAttribute("aria-busy")).toBe(
      "true",
    );
    rerender(<Attachment title="a.pdf" href="/a.pdf" detail="2 MB" />);
    expect(screen.getByRole("link", { name: "a.pdf" }).getAttribute("target")).toBe(
      "_blank",
    );
    expect(screen.getByText("2 MB")).toBeTruthy();
  });
  it("says what went wrong, and names the file on its buttons", async () => {
    const [retry, remove] = [vi.fn(), vi.fn()];
    render(
      <Attachment
        title="a.pdf"
        detail="2 MB"
        errorMessage="Too big"
        onRetry={retry}
        onRemove={remove}
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Too big");
    expect(screen.queryByText("2 MB")).toBeNull();
    await userEvent.click(button("Try again: a.pdf"));
    await userEvent.click(button("Remove a.pdf"));
    expect(retry).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
  });
});

describe("Questionnaire", () => {
  const questions = [
    {
      id: "pace",
      title: "How full?",
      isRequired: true,
      allowsOther: true,
      options: [
        { id: "calm", label: "Calm", description: "One a day" },
        { id: "full", label: "Full" },
      ],
    },
    {
      id: "likes",
      title: "What do you like?",
      selectionMode: "multiple" as const,
      options: [
        { id: "food", label: "Food" },
        { id: "art", label: "Art" },
      ],
    },
    { id: "avoid", title: "Anything to avoid?" },
  ];

  it("asks one at a time, keeps the answers and sends them at the end", async () => {
    const submit = vi.fn();
    render(<Questionnaire aria-label="Trip" questions={questions} onSubmit={submit} />);
    expect(screen.getByText("1 of 3")).toBeTruthy();
    expect((button("Next") as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(screen.getByRole("radio", { name: /Calm/ }));
    await userEvent.click(button("Next"));
    expect(document.activeElement?.textContent).toBe("What do you like?");
    await userEvent.click(screen.getByRole("checkbox", { name: "Food" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Art" }));
    await userEvent.click(button("Back"));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: /Calm/ }).checked).toBe(
      true,
    );
    await userEvent.click(button("Next"));
    await userEvent.click(button("Next"));
    await userEvent.type(
      screen.getByRole("textbox", { name: "Anything to avoid?" }),
      " Crowds {Enter}",
    );
    expect(submit.mock.calls).toEqual([
      [
        {
          pace: { selectedKeys: ["calm"], other: "" },
          likes: { selectedKeys: ["food", "art"], other: "" },
          avoid: { selectedKeys: [], other: "Crowds" },
        },
      ],
    ]);
  });
  it("takes own words instead of an option, not both", async () => {
    render(<Questionnaire aria-label="Trip" questions={questions} onSubmit={vi.fn()} />);
    await userEvent.click(screen.getByRole("radio", { name: "Full" }));
    await userEvent.type(
      screen.getByRole("textbox", { name: "Something else" }),
      "Empty",
    );
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Full" }).checked).toBe(
      false,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Full" }));
    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("");
  });
  it("keeps the answers when sending fails, and can be left", async () => {
    vi.stubGlobal("reportError", vi.fn());
    const submit = vi.fn().mockRejectedValueOnce(new Error("offline"));
    const cancel = vi.fn();
    render(
      <Questionnaire
        aria-label="Trip"
        questions={questions.slice(2)}
        onSubmit={submit}
        onCancel={cancel}
        submitLabel="Start"
      />,
    );
    expect(screen.queryByText(/ of /)).toBeNull();
    await userEvent.type(screen.getByRole("textbox"), "Crowds");
    await userEvent.click(button("Start"));
    expect(await screen.findByText(/didn’t work/)).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("Crowds");
    await userEvent.click(button("Start"));
    expect(submit).toHaveBeenCalledTimes(2);
    await userEvent.click(button("Cancel"));
    expect(cancel).toHaveBeenCalledOnce();
  });
});

it("draws all of them on a server", () => {
  const html = renderToString(
    <>
      <SplitView aria-label="Width">
        <p>1</p>
        <p>2</p>
      </SplitView>
      <OneTimeCodeField label="Code" defaultValue="12" />
      <Attachment title="a.pdf" />
      <Questionnaire
        aria-label="Q"
        questions={[{ id: "a", title: "Why?" }]}
        onSubmit={() => {}}
      />
    </>,
  );
  for (const text of ["--ct-split:50%", "one-time-code", "a.pdf", "Why?"])
    expect(html).toContain(text);
});
