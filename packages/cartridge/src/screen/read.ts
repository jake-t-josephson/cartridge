import { isObject, own } from "./schema";

interface Piece {
  value: unknown;
  isWhole: boolean;
}

const DEEPEST = 60;
const SPACE = /[ \t\n\r]*/y;
const SCALAR = /-?\d[\d.eE+-]*|[a-z]+/y;
const TEXT = /"(?:[^"\\]|\\.)*"/sy;
const HALF_TEXT = /^"(?:[^"\\]|\\u[\da-fA-F]{4}|\\[^u])*/s;
const WORDS = ["true", "false", "null"];

/** What a half-written string says so far, without the half of a letter at its end. */
const wordsSoFar = (text: string): unknown =>
  JSON.parse(
    `${(HALF_TEXT.exec(text)?.[0] ?? '"').replace(/(?:[\uD800-\uDBFF]|\\u[dD][89abAB][\da-fA-F]{2})$/, "")}"`,
  );

/** Whether something half-written is worth keeping. Half an address or a number would be wrong, half a sentence isn't. */
function isOfUse(name: string, { value, isWhole }: Piece, inProps: boolean) {
  if (isWhole) return true;
  return inProps
    ? Array.isArray(value)
    : ["children", "props", "screen"].includes(name) && value !== undefined;
}

function readJson(text: string): unknown {
  let at = 0;
  const match = (pattern: RegExp) => {
    pattern.lastIndex = at;
    const found = pattern.exec(text)?.[0];
    at += found?.length ?? 0;
    return found;
  };
  const next = () => {
    match(SPACE);
    return text[at];
  };
  const broken = () => new SyntaxError(`Not JSON at ${at}`);

  function readText(): Piece {
    const whole = match(TEXT);
    if (whole !== undefined) return { value: JSON.parse(whole), isWhole: true };
    const rest = text.slice(at);
    at = text.length;
    return { value: wordsSoFar(rest), isWhole: false };
  }

  function readScalar(): Piece {
    const word = match(SCALAR);
    if (!word) throw broken();
    if (at < text.length) return { value: JSON.parse(word), isWhole: true };
    if (/^[a-z]/.test(word) && !WORDS.some((one) => one.startsWith(word))) throw broken();
    return { value: undefined, isWhole: WORDS.includes(word) };
  }

  /** Reads up to `end`, with `readOne` for what's between the commas. Says whether the end was there. */
  function readMany(end: string, readOne: () => void): boolean {
    at += 1;
    if (next() === end) {
      at += 1;
      return true;
    }
    while (next() !== undefined) {
      readOne();
      const mark = next();
      if (mark === undefined) return false;
      if (mark !== "," && mark !== end) throw broken();
      at += 1;
      if (mark === end) return true;
    }
    return false;
  }

  function readValue(inProps: boolean, depth: number): Piece {
    if (depth > DEEPEST) throw broken();
    const first = next();
    if (first === undefined) return { value: undefined, isWhole: false };
    if (first === '"') return readText();
    if (first === "[") {
      const value: unknown[] = [];
      const isWhole = readMany("]", () => {
        const item = readValue(inProps, depth + 1);
        if (item.isWhole || (!inProps && isObject(item.value))) value.push(item.value);
      });
      return { value, isWhole };
    }
    if (first !== "{") return readScalar();
    const entries: [string, unknown][] = [];
    const isWhole = readMany("}", () => {
      if (next() !== '"') throw broken();
      const name = readText();
      const colon = next();
      if (colon === undefined) return;
      if (colon !== ":") throw broken();
      at += 1;
      const key = String(name.value);
      const inner = readValue(inProps || key === "props", depth + 1);
      if (isOfUse(key, inner, inProps)) entries.push([key, inner.value]);
    });
    return { value: Object.fromEntries(entries), isWhole };
  }

  const { value, isWhole } = readValue(false, 0);
  if (isWhole && next() !== undefined) throw broken();
  return value;
}

/**
 * Reads the JSON of a screen while a model is still writing it, for `Screen` with `isPending`. It
 * gives what is there so far: half a sentence stays, half a number or address is left out.
 * `undefined` when it isn't JSON.
 *
 * @example
 * <Screen
 *   isPending
 *   parts={screenParts}
 *   value={readScreen('{"screen":{"type":"Text","children":"Your trip is on Fri')}
 * />
 */
export function readScreen(text: string): unknown {
  try {
    const value = readJson(text);
    return isObject(value) && !("type" in value) && own(value, "screen") !== undefined
      ? value.screen
      : value;
  } catch {
    return undefined;
  }
}
