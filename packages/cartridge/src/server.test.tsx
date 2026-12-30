import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { files, run } from "./utils/test-examples";

it.each(files.map(({ name, code }) => [name, code]))(
  "%s renders on a server",
  (_name, code) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(typeof document).toBe("undefined");
    expect(() => renderToString(run(code).example!)).not.toThrow();
    expect(error.mock.calls.map((c) => c.join(" "))).toEqual([]);
    error.mockRestore();
  },
);
