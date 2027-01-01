import type { ScreenAction } from "./action";
import { checkInput } from "./action";
import type { ScreenParts } from "./part";
import { isObject, own, problemsIn, toJsonSchema } from "./schema";

/** A screen as data: one part, with its props and what's inside. It is plain JSON. */
export interface ScreenValue {
  /** The name of a part, such as "Card" */
  type: string;
  props?: Record<string, unknown>;
  /** Words, or more parts */
  children?: string | ScreenValue[];
}

/** What a screen may be made of */
export interface ScreenRules {
  /** The pieces it can be made of: `screenParts`, some of them, or your own */
  parts: ScreenParts;
  /** What its buttons can do. Without any, a screen has no buttons. */
  actions?: readonly ScreenAction[];
}

const MOST_PARTS = 300;
const DEEPEST = 12;
const MOST_PROBLEMS = 20;
const MOST_WORDS = 10_000;
const BUTTON = "Button";
const NO_PROPS = { type: "object", properties: {} } as const;
const KEYS = ["type", "props", "children"];

function checkButton(props: unknown, actions: readonly ScreenAction[], at: string) {
  if (!isObject(props)) return [`${at} needs props with an action.`];
  const extra = Object.keys(props).filter((name) => !["action", "input"].includes(name));
  if (extra.length > 0) return [`${at} only takes action and input.`];
  const action = actions.find(({ name }) => name === props.action);
  if (!action)
    return [
      `${at} needs an action that exists: ${actions.map(({ name }) => name).join(", ") || "there are none here"}.`,
    ];
  return checkInput(action, props.input ?? {}).map((problem) => `${at}: ${problem}`);
}

/**
 * Everything that is wrong with a screen an agent wrote, as sentences it can use to put it right.
 * Empty when it's fine. `Screen` runs it too, so a screen that fails is never drawn.
 */
export function checkScreen(value: unknown, { parts, actions = [] }: ScreenRules) {
  const problems: string[] = [];
  let count = 0;

  function visit(node: unknown, path: string, depth: number) {
    if (problems.length >= MOST_PROBLEMS) return;
    count += 1;
    if (count === MOST_PARTS + 1)
      problems.push(`A screen has at most ${MOST_PARTS} parts.`);
    if (count > MOST_PARTS) return;
    if (!isObject(node) || typeof node.type !== "string") {
      problems.push(`${path} needs a type, such as "Card".`);
      return;
    }
    const { type, props, children } = node;
    const at = `${path} (${type})`;
    const extra = Object.keys(node).filter((key) => !KEYS.includes(key));
    if (extra.length > 0) problems.push(`${at} puts ${extra.join(", ")} outside props.`);
    if (type === BUTTON && !own(parts, type)) {
      problems.push(...checkButton(props, actions, at));
      if (children !== undefined)
        problems.push(`${at} takes no children: the action names it.`);
      return;
    }
    const part = own(parts, type);
    if (!part) {
      problems.push(
        `${at} doesn't exist here. Use ${[...Object.keys(parts), BUTTON].join(", ")}.`,
      );
      return;
    }
    problems.push(...problemsIn(props ?? {}, part.props ?? NO_PROPS, at));
    if (part.content === "words") {
      if (typeof children !== "string" || children.trim() === "")
        problems.push(`${at} needs words as its children.`);
      else if (children.length > MOST_WORDS)
        problems.push(`${at} takes at most ${MOST_WORDS} letters.`);
    } else if (part.content === "parts") {
      if (!Array.isArray(children)) problems.push(`${at} needs a list of parts inside.`);
      else if (depth >= DEEPEST)
        problems.push(`${at} is more than ${DEEPEST} parts deep.`);
      else
        children.forEach((child, i) => visit(child, `${path}.children[${i}]`, depth + 1));
    } else if (children !== undefined) {
      problems.push(`${at} takes no children.`);
    }
  }

  visit(value, "screen", 1);
  return problems.slice(0, MOST_PROBLEMS);
}

/** Hides amounts until the agent has said whether they are private, because that can come last. */
function hiddenSoFar(node: ScreenValue, { parts }: ScreenRules): ScreenValue {
  const canHide =
    own(parts, node.type)?.props?.properties.isSensitive?.type === "boolean";
  return canHide ? { ...node, props: { isSensitive: true, ...node.props } } : node;
}

/** The part of an unfinished screen that can be drawn: every piece in it fits the rules. */
export function fitsSoFar(
  node: unknown,
  rules: ScreenRules,
  depth = 1,
): ScreenValue | undefined {
  if (!isObject(node) || typeof node.type !== "string" || depth > DEEPEST) return;
  const { children, ...rest } = node;
  if (own(rules.parts, node.type)?.content !== "parts")
    return checkScreen(node, rules).length === 0
      ? hiddenSoFar(node as unknown as ScreenValue, rules)
      : undefined;
  const shell = { ...rest, type: node.type, children: [] };
  if (checkScreen(shell, rules).length > 0) return;
  const inside = (Array.isArray(children) ? children : []).flatMap(
    (child) => fitsSoFar(child, rules, depth + 1) ?? [],
  );
  return hiddenSoFar({ ...shell, children: inside }, rules);
}

/**
 * What an agent needs to write a screen, as JSON Schema: every part with its props, and every
 * action. Use it as the input of a tool, then run `checkScreen` on what comes back.
 */
export function screenSchema({ parts, actions = [] }: ScreenRules) {
  const inside = { type: "array", items: { $ref: "#/$defs/part" } };
  const forms = Object.entries(parts).map(([name, part]) => ({
    type: "object",
    description: part.description,
    properties: {
      type: { const: name },
      ...(part.props && { props: toJsonSchema(part.props) }),
      ...(part.content && {
        children: part.content === "words" ? { type: "string" } : inside,
      }),
    },
    required: [
      "type",
      ...(part.props?.required?.length ? ["props"] : []),
      ...(part.content ? ["children"] : []),
    ],
    additionalProperties: false,
  }));
  const buttons = actions.map((action) => ({
    type: "object",
    description: `${action.formatTitle ? `A button for "${action.title}" that names what its input is about.` : `A button that says "${action.title}".`} ${action.description}`,
    properties: {
      type: { const: BUTTON },
      props: {
        type: "object",
        properties: {
          action: { const: action.name },
          input: toJsonSchema(action.input),
        },
        required: ["action", ...(action.input.required?.length ? ["input"] : [])],
        additionalProperties: false,
      },
    },
    required: ["type", "props"],
    additionalProperties: false,
  }));
  return {
    type: "object",
    properties: { screen: { $ref: "#/$defs/part" } },
    required: ["screen"],
    additionalProperties: false,
    $defs: { part: { anyOf: [...forms, ...buttons] } },
  };
}
