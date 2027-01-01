import type { ActionTone } from "../vocabulary";
import {
  type ObjectSchema,
  type ValueOf,
  isObject,
  problemsIn,
  toJsonSchema,
} from "./schema";

/** Something people and agents can both do, such as finishing a chore */
export interface ScreenAction {
  /** What agents call it, such as "finish_chore" */
  name: string;
  /** What the button says, such as "Finish chore" */
  title: string;
  /** What it does and when to use it. Agents read it, and people do before something destructive. */
  description: string;
  /** What it needs to know, as JSON Schema */
  input: ObjectSchema;
  /** `danger` when it can't be taken back. People are then asked first. */
  tone?: ActionTone;
  /** Does it. Check again on the server who is asking. */
  run: (input: never) => unknown;
}

/** An action as a tool for an agent, in the shape MCP uses */
export interface ActionTool {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: { destructiveHint: boolean };
  /** Checks what the agent sent, then does it. The error says what to put right. */
  run: (input: unknown) => Promise<unknown>;
}

/**
 * Describes something people and agents can both do, once. Give it to `Screen` for a button, and
 * to `actionTools` for an agent. `run` only ever gets an input that fits.
 *
 * @example
 * <Screen
 *   parts={screenParts}
 *   actions={[
 *     defineAction({
 *       name: "finish_chore",
 *       title: "Finish chore",
 *       description: "Marks a chore as done today.",
 *       input: {
 *         type: "object",
 *         properties: { chore: { type: "string", description: "The id of the chore" } },
 *         required: ["chore"],
 *       },
 *       run: ({ chore }) => console.log(chore),
 *     }),
 *   ]}
 *   value={{
 *     type: "Button",
 *     props: { action: "finish_chore", input: { chore: "plants" } },
 *   }}
 * />
 */
export function defineAction<const S extends ObjectSchema>(
  action: Omit<ScreenAction, "input" | "run"> & {
    input: S;
    run: (input: ValueOf<S>) => unknown;
  },
): ScreenAction {
  if (!/^[a-z][a-z0-9_]*$/.test(action.name))
    throw new Error(`An action's name is like finish_chore, not ${action.name}`);
  return action;
}

/** What doesn't fit in the input of an action, as sentences. Empty when it's fine. */
export const checkInput = (action: Pick<ScreenAction, "input">, input: unknown) =>
  problemsIn(input, action.input, "The input");

/** Runs an action, unless its input doesn't fit. */
export async function runAction(action: ScreenAction, input: unknown): Promise<unknown> {
  const problems = checkInput(action, input);
  if (problems.length > 0 || !isObject(input)) throw new Error(problems.join(" "));
  return action.run(input as never);
}

/** The same actions as tools for an agent, for an MCP server or your own loop. */
export const actionTools = (actions: readonly ScreenAction[]): ActionTool[] =>
  actions.map((action) => ({
    name: action.name,
    title: action.title,
    description: action.description,
    inputSchema: toJsonSchema(action.input),
    annotations: { destructiveHint: action.tone === "danger" },
    run: (input) => runAction(action, input),
  }));
