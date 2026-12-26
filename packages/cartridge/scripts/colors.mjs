import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const css = ["tokens.css", "cartridges.css"]
  .map((f) => {
    try {
      return readFileSync(
        fileURLToPath(new URL(`../src/styles/${f}`, import.meta.url)),
        "utf8",
      );
    } catch {
      return "";
    }
  })
  .join("\n")
  .replace(/\/\*[\s\S]*?\*\//g, "");

const rules = [...css.matchAll(/(?:^|[{}\n])\s*([^{}@;]+?)\s*\{([^{}]*)\}/g)].map(
  ([, selector, body]) => ({
    selectors: selector.split(",").map((s) => s.trim()),
    tokens: [...body.matchAll(/(--ct-[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value.trim(),
    ]),
  }),
);
export const cartridges = [
  ...new Set([
    "classic",
    ...[...css.matchAll(/data-cartridge="(\w+)"/g)].map((m) => m[1]),
  ]),
];

export function palette({
  cartridge = "classic",
  theme = "light",
  isColorBlind = false,
}) {
  const on = new Set([":root", "[data-cartridge]", `[data-cartridge="${cartridge}"]`]);
  if (isColorBlind)
    for (const s of [...on])
      on.add(s === ":root" ? "[data-color-blind]" : `${s}[data-color-blind]`);
  const matched = rules.filter((r) => r.selectors.some((s) => on.has(s)));
  const weight = (r) =>
    Math.max(
      ...r.selectors
        .filter((s) => on.has(s))
        .map((s) => s.split("[").length + (s === ":root" ? 1 : 0)),
    );
  const tokens = new Map(
    matched
      .map((r, i) => [r, weight(r) * 1000 + i])
      .sort((a, b) => a[1] - b[1])
      .flatMap(([r]) => r.tokens),
  );
  const read = (value) => {
    if (!value) return undefined;
    const pair = /^light-dark\((.*)\)$/.exec(value);
    if (pair) return read(splitComma(pair[1])[theme === "dark" ? 1 : 0].trim());
    const ref = /^var\((--[\w-]+)\)$/.exec(value);
    if (ref) return read(tokens.get(ref[1]));
    if (value === "black") return "#000000";
    if (value === "white") return "#FFFFFF";
    return /^#[0-9a-f]{6}$/i.test(value) ? value : undefined;
  };
  return (name) => {
    const color = read(tokens.get(`--ct-${name}`));
    if (!color) throw new Error(`--ct-${name} isn't a colour in ${cartridge}`);
    return color;
  };
}
const splitComma = (text) => {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] === ")") depth--;
    if (text[i] === "," && !depth) return [text.slice(0, i), text.slice(i + 1)];
  }
  return [text, text];
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const linear = (hex) =>
  rgb(hex).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const light = (hex) =>
  linear(hex).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export function contrast(a, b) {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
export const mix = (a, b, share) =>
  `#${rgb(a)
    .map((v, i) =>
      Math.round((v * (1 - share) + rgb(b)[i] * share) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

const SIGHT = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
function oklab([r, g, b]) {
  const [l, m, s] = [
    0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
    0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
    0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
  ].map(Math.cbrt);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export function worstDifference(a, b, kinds = Object.keys(SIGHT)) {
  return Math.min(
    ...kinds.map((kind) => {
      const see = (hex) =>
        oklab(
          SIGHT[kind].map((row) =>
            Math.min(
              1,
              Math.max(
                0,
                row.reduce((sum, k, i) => sum + k * linear(hex)[i], 0),
              ),
            ),
          ),
        );
      const [x, y] = [see(a), see(b)];
      return 100 * Math.hypot(...x.map((v, i) => v - y[i]));
    }),
  );
}

const HEAT = 0.35;
const SURFACES = ["bg", "surface"];
export function checks(options) {
  const t = palette(options);
  const out = [];
  const text = (name, a, b) => out.push({ name, value: contrast(a, b), min: 4.5 });
  const shape = (name, a, b) => out.push({ name, value: contrast(a, b), min: 3 });
  for (const s of [...SURFACES, "raised", "field"])
    for (const ink of ["fg", "fg-muted"]) text(`${ink} on ${s}`, t(ink), t(s));
  for (const s of SURFACES) {
    for (const ink of ["link", "danger-text", "warning-text", "delta-good", "delta-bad"])
      text(`${ink} on ${s}`, t(ink), t(s));
    for (const mark of ["outline", "primary", "focus", "danger"])
      shape(`${mark} on ${s}`, t(mark), t(s));
  }
  shape("outline on field", t("outline"), t("field"));
  shape("success on surface", t("success"), t("surface"));
  shape("on-success on success", t("on-success"), t("success"));
  for (const [state, share] of [
    ["", 0],
    [" pointed at", 0.1],
    [" pressed", 0.18],
  ]) {
    text(
      `primary button${state}`,
      t("on-primary"),
      mix(t("primary"), t("press-tint"), share),
    );
    text(
      `danger button${state}`,
      t("status-critical-fg"),
      mix(t("status-critical-bg"), "#000000", share),
    );
    text(`outline button${state}`, t("fg"), mix(t("raised"), t("fg"), share));
    text(
      `outline danger button${state}`,
      t("danger-text"),
      mix(t("surface"), t("status-critical-bg"), share),
    );
  }
  for (const s of ["good", "warning", "serious", "critical"])
    text(`${s} badge`, t(`status-${s}-fg`), t(`status-${s}-bg`));
  text("on-accent on accent", t("on-accent"), t("accent"));
  text("on-danger on danger", t("on-danger"), t("danger"));
  for (let i = 1; i <= 8; i++)
    shape(`chart-${i} on surface`, t(`chart-${i}`), t("surface"));
  text("busiest heatmap day", t("fg"), mix(t("surface"), t("chart-1"), HEAT));
  if (options.isColorBlind) {
    const differ = (name, a, b) =>
      out.push({
        name: `${name} look different`,
        value: worstDifference(t(a), t(b)),
        min: 10,
      });
    differ("good and bad change", "delta-good", "delta-bad");
    differ("good and critical", "status-good-bg", "status-critical-bg");
    differ("good and warning", "status-good-bg", "status-warning-bg");
    differ("warning and critical", "status-warning-bg", "status-critical-bg");
    differ("success and danger", "success", "danger");
    for (let i = 1; i < 6; i++)
      differ(`chart-${i} and chart-${i + 1}`, `chart-${i}`, `chart-${i + 1}`);
  }
  return out;
}

export const combinations = cartridges.flatMap((cartridge) =>
  ["light", "dark"].flatMap((theme) =>
    [false, true].map((isColorBlind) => ({ cartridge, theme, isColorBlind })),
  ),
);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const options of combinations) {
    const all = checks(options);
    const bad = all.filter((c) => c.value < c.min);
    console.log(
      `${options.cartridge} ${options.theme}${options.isColorBlind ? " color-blind" : ""}: ${all.length - bad.length}/${all.length}`,
    );
    for (const c of bad)
      console.log(`   ${c.name}: ${c.value.toFixed(2)}, needs ${c.min}`);
  }
}
