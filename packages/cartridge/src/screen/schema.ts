interface Described {
  /** What it is for. The agent reads this. */
  description?: string;
}

/** Words, one of a few words, or with `format="path"` an address in this app */
export interface TextSchema extends Described {
  type: "string";
  enum?: readonly string[];
  /** `path` only takes an address inside the app, such as "/trips/4". `date` takes "2027-01-31", and `currency` a code such as "USD". */
  format?: "path" | "date" | "currency";
  minLength?: number;
  /** 2,000 when you leave it out */
  maxLength?: number;
}

/** A number */
export interface NumberSchema extends Described {
  type: "number" | "integer";
  minimum?: number;
  maximum?: number;
}

/** Yes or no */
export interface BooleanSchema extends Described {
  type: "boolean";
}

/** Several of the same */
export interface ListSchema extends Described {
  type: "array";
  items: ValueSchema;
  minItems?: number;
  /** 200 when you leave it out */
  maxItems?: number;
}

/** Named values. Names that aren't here are refused. */
export interface ObjectSchema extends Described {
  type: "object";
  properties: { readonly [name: string]: ValueSchema };
  required?: readonly string[];
}

/** The part of JSON Schema that parts and actions use to say what they take */
export type ValueSchema =
  TextSchema | NumberSchema | BooleanSchema | ListSchema | ObjectSchema;

type RequiredNames<S extends ObjectSchema> = S["required"] extends readonly (infer N)[]
  ? N
  : never;
type Flat<T> = { [K in keyof T]: T[K] };

/** The TypeScript type of what fits a schema */
export type ValueOf<S> = S extends { type: "string"; enum: readonly (infer W)[] }
  ? W
  : S extends { type: "string" }
    ? string
    : S extends { type: "number" | "integer" }
      ? number
      : S extends { type: "boolean" }
        ? boolean
        : S extends { type: "array"; items: infer I }
          ? ValueOf<I>[]
          : S extends ObjectSchema
            ? Flat<
                {
                  -readonly [
                    K in keyof S["properties"] as K extends RequiredNames<S> ? K : never
                  ]: ValueOf<S["properties"][K]>;
                } & {
                  -readonly [
                    K in keyof S["properties"] as K extends RequiredNames<S> ? never : K
                  ]?: ValueOf<S["properties"][K]>;
                }
              >
            : never;

const MOST_LETTERS = 2000;
const MOST_ITEMS = 200;
const CURRENCY = /^[A-Z]{3}$/;

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
export const own = <T>(
  of: { readonly [name: string]: T },
  name: string,
): T | undefined => (Object.hasOwn(of, name) ? of[name] : undefined);

/** An address inside the app: one slash first, and nothing a browser reads as another site. */
function isPath(value: string) {
  if (!/^\/(?![/\\])/.test(value) || /[\\\s]/.test(value)) return false;
  return new URL(value, "https://app.invalid").origin === "https://app.invalid";
}

function isDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(`${value}T`);
}

function checkText(value: string, schema: TextSchema): string | undefined {
  const { minLength = 0, maxLength = MOST_LETTERS } = schema;
  if (schema.enum && !schema.enum.includes(value))
    return `has to be one of ${schema.enum.join(", ")}`;
  if (value.length < minLength)
    return minLength === 1 ? "is empty" : `needs at least ${minLength} letters`;
  if (value.length > maxLength) return `takes at most ${maxLength} letters`;
  if (schema.format === "path" && !isPath(value))
    return 'has to be an address in this app, such as "/trips/4"';
  if (schema.format === "date" && !isDate(value))
    return 'has to be a date, such as "2027-01-31"';
  if (schema.format === "currency" && !CURRENCY.test(value))
    return 'has to be the code of a currency, such as "USD"';
}

function checkNumber(value: unknown, schema: NumberSchema): string | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return "has to be a number";
  if (schema.type === "integer" && !Number.isInteger(value))
    return "has to be a whole number";
  if (schema.minimum !== undefined && value < schema.minimum)
    return `can't be under ${schema.minimum}`;
  if (schema.maximum !== undefined && value > schema.maximum)
    return `can't be over ${schema.maximum}`;
}

/** Everything in a value that doesn't fit, each as a sentence that starts with where it is. */
export function problemsIn(value: unknown, schema: ValueSchema, at: string): string[] {
  const say = (problem?: string) => (problem ? [`${at} ${problem}.`] : []);
  switch (schema.type) {
    case "string":
      return typeof value === "string"
        ? say(checkText(value, schema))
        : say("has to be words");
    case "number":
    case "integer":
      return say(checkNumber(value, schema));
    case "boolean":
      return typeof value === "boolean" ? [] : say("has to be true or false");
    case "array": {
      if (!Array.isArray(value)) return say("has to be a list");
      const { minItems = 0, maxItems = MOST_ITEMS } = schema;
      if (value.length < minItems) return say(`needs at least ${minItems}`);
      if (value.length > maxItems) return say(`takes at most ${maxItems}`);
      return value.flatMap((item, i) => problemsIn(item, schema.items, `${at}[${i}]`));
    }
    case "object": {
      if (!isObject(value)) return say("has to be an object");
      const missing = (schema.required ?? [])
        .filter((name) => own(value, name) === undefined)
        .map((name) => `${at} needs ${name}.`);
      const wrong = Object.entries(value).flatMap(([name, inner]) => {
        const known = own(schema.properties, name);
        if (!known)
          return [
            `${at} doesn't take ${name}. It takes ${Object.keys(schema.properties).join(", ") || "nothing"}.`,
          ];
        return inner === undefined ? [] : problemsIn(inner, known, `${at}.${name}`);
      });
      return [...missing, ...wrong];
    }
  }
}

/** The same schema for a model: it says out loud that other names are refused. */
export function toJsonSchema(schema: ValueSchema): Record<string, unknown> {
  if (schema.type === "array") return { ...schema, items: toJsonSchema(schema.items) };
  if (schema.type === "object")
    return {
      ...schema,
      properties: Object.fromEntries(
        Object.entries(schema.properties).map(([name, inner]) => [
          name,
          toJsonSchema(inner),
        ]),
      ),
      additionalProperties: false,
    };
  if (schema.type === "string" && schema.format === "path") {
    const { format: _, ...rest } = schema;
    return { ...rest, pattern: "^/(?![/\\\\])" };
  }
  if (schema.type === "string" && schema.format === "currency") {
    const { format: _, ...rest } = schema;
    return { ...rest, pattern: CURRENCY.source };
  }
  return { ...schema };
}
