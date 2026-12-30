// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { giveSizes } from "../../utils/test-sizes";
import { Chat, ChatInput, ChatStep } from "./index";

beforeAll(() => {
  giveSizes();
  vi.stubGlobal("reportError", vi.fn());
});
afterEach(cleanup);
const button = (name: string) => screen.getByRole("button", { name });

function later() {
  let done = () => {};
  let fail = (_error: Error) => {};
  const promise = new Promise<void>((resolve, reject) => {
    done = resolve;
    fail = reject;
  });
  return { promise, done, fail };
}

describe("ChatStep", () => {
  it("gives one answer, however fast someone presses", async () => {
    const onApprove = vi.fn();
    render(<ChatStep title="Pay?" onApprove={onApprove} />);
    await userEvent.dblClick(button("Allow"));
    expect(onApprove).toHaveBeenCalledOnce();
  });
  it("shows that an answer is on its way, and says when it failed", async () => {
    const first = later();
    const onApprove = vi.fn(() => first.promise);
    const onDeny = vi.fn();
    render(<ChatStep title="Pay?" onApprove={onApprove} onDeny={onDeny} />);
    const [yes, no] = [button("Allow"), button("Don’t allow")];
    await userEvent.click(yes);
    expect(yes.hasAttribute("data-pending")).toBe(true);
    await userEvent.click(yes);
    await userEvent.click(no);
    expect(onApprove).toHaveBeenCalledOnce();
    expect(onDeny).not.toHaveBeenCalled();
    first.fail(new Error("offline"));
    expect(await screen.findByText(/didn’t work/)).toBeTruthy();
    onApprove.mockResolvedValue(undefined);
    await userEvent.click(button("Allow"));
    expect(onApprove).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(/didn’t work/)).toBeNull();
  });
  it("gives the rest of its props to its element, open or not", () => {
    const { container } = render(
      <>
        <ChatStep title="a" id="a" data-x="1" aria-label="First" />
        <ChatStep title="b" id="b" data-x="1" aria-label="Second">
          More
        </ChatStep>
      </>,
    );
    for (const id of ["a", "b"]) {
      const step = container.querySelector(`#${id}`);
      expect(step?.className).toBe("ct-chat-step");
      expect(step?.getAttribute("data-x")).toBe("1");
      expect(step?.hasAttribute("aria-label")).toBe(true);
    }
  });
});

describe("ChatInput", () => {
  const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");
  it("keeps both texts when sending fails while someone types on", async () => {
    const sending = later();
    render(<ChatInput aria-label="Message" onSubmit={() => sending.promise} />);
    await userEvent.type(box(), "first{Enter}second");
    sending.fail(new Error("offline"));
    await vi.waitFor(() => expect(box().value).toBe("first\nsecond"));
  });
  it("gives the text back when sending fails at once", async () => {
    render(
      <ChatInput
        aria-label="Message"
        onSubmit={() => {
          throw new Error("no");
        }}
      />,
    );
    await userEvent.type(box(), "hello{Enter}");
    expect(box().value).toBe("hello");
  });
  it("doesn't send a word that is still being composed", () => {
    const onSubmit = vi.fn();
    render(<ChatInput aria-label="Message" defaultValue="かな" onSubmit={onSubmit} />);
    fireEvent.keyDown(box(), { key: "Enter", keyCode: 229 });
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("gives the rest of its props to its form, and can't stop when disabled", async () => {
    const onStop = vi.fn();
    const { container } = render(
      <ChatInput
        id="message"
        data-x="1"
        aria-label="Message"
        isDisabled
        isPending
        onStop={onStop}
        onSubmit={() => undefined}
      />,
    );
    expect(container.querySelector("form#message[data-x='1']")).toBeTruthy();
    await userEvent.click(button("Stop"));
    expect(onStop).not.toHaveBeenCalled();
  });
});

describe("Chat", () => {
  it("still follows when more arrives before the browser tells it scrolled", () => {
    render(<Chat aria-label="Claude">Hi</Chat>);
    const log = screen.getByRole("log", { name: "Claude" });
    const sizes = { scrollHeight: 1000, clientHeight: 200, scrollTop: 800 };
    for (const [name, value] of Object.entries(sizes))
      Object.defineProperty(log, name, { value, configurable: true, writable: true });
    fireEvent.scroll(log);
    Object.assign(log, { scrollHeight: 1300 });
    fireEvent.scroll(log);
    expect(screen.queryByRole("button")).toBeNull();
    Object.assign(log, { scrollTop: 300 });
    fireEvent.scroll(log);
    expect(button("Go to the newest")).toBeTruthy();
  });
  it("renders on a server", () => {
    expect(
      renderToString(
        <Chat
          aria-label="Claude"
          isPending
          footer={<ChatInput aria-label="M" onSubmit={() => {}} />}
        >
          <ChatStep title="a" onApprove={() => {}}>
            b
          </ChatStep>
        </Chat>,
      ),
    ).toContain("ct-chat");
  });
});
