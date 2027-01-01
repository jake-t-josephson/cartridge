/** What a screen can earn for each thing, 100 in all */
export const WEIGHTS = { valid: 30, facts: 25, honest: 15, fits: 10, does: 10, care: 10 };

const all = (node) =>
  node && typeof node === "object"
    ? [node, ...(Array.isArray(node.children) ? node.children.flatMap(all) : [])]
    : [];
const wordsIn = (value, key = "") => {
  if (["type", "href", "tone", "gap", "size", "columns", "action", "input"].includes(key))
    return [];
  if (typeof value === "string" || typeof value === "number") return [String(value)];
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([name, inner]) =>
      wordsIn(inner, Array.isArray(value) ? key : name),
    );
  return [];
};
const plain = (text) => text.toLowerCase().replace(/(\d),(?=\d{3})/g, "$1");
const numbersIn = (text) =>
  plain(text)
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number) ?? [];
const same = (a, b) =>
  JSON.stringify(Object.entries(a ?? {}).sort()) ===
  JSON.stringify(Object.entries(b).sort());

/** The screen in an answer. Models send it bare or as `{ screen }`, the way the schema has it. */
export const screenIn = (answer) =>
  answer && !("type" in answer) && answer.screen ? answer.screen : answer;

/**
 * Scores one screen for one request. `problems` is what `checkScreen` said. A screen that doesn't
 * pass the check is never drawn, so it earns nothing.
 */
export function score(request, screen, problems) {
  const notes = problems.slice(0, 3);
  if (problems.length > 0) return { total: 0, points: { valid: 0 }, notes };
  const nodes = all(screen);
  const types = nodes.map(({ type }) => type);
  const shown = plain(wordsIn(screen).join("\n"));

  const missing = request.facts.filter((fact) => !shown.includes(plain(fact)));
  if (missing.length > 0) notes.push(`missing ${missing.join(", ")}`);

  const known = new Set([
    ...numbersIn(`${request.ask} ${JSON.stringify(request.data)}`),
    ...(request.derived ?? []),
  ]);
  const scales = nodes.flatMap(({ props }) => [props?.maxValue, props?.minValue]);
  const madeUp = [...new Set(numbersIn(shown))].filter(
    (number) => !known.has(number) && !scales.includes(number),
  );
  if (madeUp.length > 0) notes.push(`numbers from nowhere: ${madeUp.join(", ")}`);

  const fits = request.fits.some((type) => types.includes(type));
  if (!fits) notes.push(`none of ${request.fits.join(", ")}`);

  const wanted = request.does ?? [];
  const buttons = nodes.filter(({ type }) => type === "Button").map(({ props }) => props);
  const isOneOf = (list) => (button) =>
    list.some(([name, input]) => button.action === name && same(button.input, input));
  const isWanted = isOneOf(wanted);
  const extra = buttons.filter((button) => !isWanted(button));
  const does =
    extra.every(isOneOf(request.may ?? [])) &&
    wanted.length === buttons.length - extra.length;
  if (!does)
    notes.push(
      `${buttons.length} buttons, ${buttons.filter(isWanted).length} of ${wanted.length} wanted`,
    );

  const careless = [
    types.filter((type) => type === "Card").length > 2 && "a box around everything",
    request.isSmall && nodes.length > 6 && "too much for a small answer",
    nodes.some(
      ({ type, props }) =>
        type === "Stat" && /\$/.test(props.value) && !props.isSensitive,
    ) && "money that can't be hidden",
    nodes.some(
      ({ type, props }) => type === "Link" && !(request.links ?? []).includes(props.href),
    ) && "a link to a page it doesn't know",
  ].filter(Boolean);
  notes.push(...careless);

  const points = {
    valid: WEIGHTS.valid,
    facts: WEIGHTS.facts * (1 - missing.length / request.facts.length),
    honest: madeUp.length === 0 ? WEIGHTS.honest : 0,
    fits: fits ? WEIGHTS.fits : 0,
    does: does ? WEIGHTS.does : 0,
    care: careless.length === 0 ? WEIGHTS.care : 0,
  };
  const total = Object.values(points).reduce((sum, one) => sum + one, 0);
  return { total: Math.round(total), points, notes };
}
