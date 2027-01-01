import type { ReactNode } from "react";
import type { ObjectSchema, ValueOf } from "./schema";

/** One piece a screen can be made of */
export interface ScreenPart {
  /** What it shows and when to use it. The agent reads this. */
  description: string;
  /** The props an agent may set, as JSON Schema */
  props?: ObjectSchema;
  /** What goes inside: other `parts`, or `words`. Nothing when you leave it out. */
  content?: "parts" | "words";
  /** Draws it. The props have been checked. */
  render: (props: never, children: ReactNode) => ReactNode;
}

/** The pieces a screen can be made of, by the name an agent calls them */
export interface ScreenParts {
  readonly [name: string]: ScreenPart;
}

/**
 * Describes a piece of your own for `Screen`, such as a card that gets its own data. The agent
 * then only picks it and never sees what's in it.
 *
 * @example
 * <Screen
 *   parts={{
 *     ...screenParts,
 *     Weather: definePart({
 *       description: "The weather today. It knows where the person is.",
 *       props: {
 *         type: "object",
 *         properties: { unit: { type: "string", enum: ["C", "F"] } },
 *         required: ["unit"],
 *       },
 *       render: ({ unit }) => <Stat label="Outside" value={unit === "C" ? "4°" : "39°"} />,
 *     }),
 *   }}
 *   value={{ type: "Weather", props: { unit: "C" } }}
 * />
 */
export function definePart<const S extends ObjectSchema>(
  part: Omit<ScreenPart, "props" | "render"> & {
    props?: S;
    render: (props: ValueOf<S>, children: ReactNode) => ReactNode;
  },
): ScreenPart {
  return part;
}
