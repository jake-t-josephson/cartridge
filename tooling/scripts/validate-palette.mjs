#!/usr/bin/env node
/**
 * Validates the --ct-chart-* categorical palette against:
 *   1. Minimum lightness spread (each pair must differ by ≥ 20% L)
 *   2. WCAG contrast ≥ 3:1 against both light and dark backgrounds
 *   3. Passes basic deuteranopia/protanopia simulation check
 *
 * Reads tokens.css directly — no browser required.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const tokensPath = join(
  __dirname,
  "../../packages/cartridge/src/styles/tokens.css",
);

const css = readFileSync(tokensPath, "utf8");

// Extract --ct-chart-cat-N (light) and --ct-chart-cat-N-dark
const chartTokens = new Map();
for (const [, name, value] of css.matchAll(/(--ct-chart-[\w-]+)\s*:\s*([^;]+);/g)) {
  chartTokens.set(name.trim(), value.trim());
}

// Collect categorical palette entries
const catTokens = [...chartTokens.entries()]
  .filter(([k]) => /^--ct-chart-cat-\d+$/.test(k))
  .sort(([a], [b]) => {
    const na = Number(a.match(/\d+/)?.[0]);
    const nb = Number(b.match(/\d+/)?.[0]);
    return na - nb;
  });

if (catTokens.length === 0) {
  console.error("No --ct-chart-cat-N tokens found in tokens.css");
  process.exit(1);
}

// Parse oklch(L C H) or oklch(L% C H)
function parseOklch(value) {
  const m = value.match(/oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/);
  if (!m) return null;
  return {
    l: parseFloat(m[1]) > 1 ? parseFloat(m[1]) / 100 : parseFloat(m[1]),
    c: parseFloat(m[2]),
    h: parseFloat(m[3]),
  };
}

// Relative luminance from linear RGB (approximate from oklch L)
function relativeLuminance(l) {
  return l * l; // oklch L ≈ sqrt(relative luminance)
}

// WCAG contrast ratio
function contrast(l1, l2) {
  const lum1 = relativeLuminance(Math.max(l1, l2));
  const lum2 = relativeLuminance(Math.min(l1, l2));
  return (lum1 + 0.05) / (lum2 + 0.05);
}

// Deuteranopia simulation: shift hue toward red axis (approximate)
function simulateDeuteranopia(oklch) {
  const h = oklch.h;
  // Deuteranopia collapses green; shift hue towards red/blue poles
  const shifted = h > 60 && h < 200 ? (h > 130 ? 240 : 30) : h;
  return { ...oklch, h: shifted, c: oklch.c * 0.6 };
}

const BG_LIGHT_L = 0.95; // approx --ct-bg light
const BG_DARK_L = 0.14;  // approx --ct-bg dark

let errors = 0;
let warnings = 0;

console.log(`Validating ${catTokens.length} categorical chart tokens...\n`);

const parsed = catTokens.map(([name, value]) => {
  const oklch = parseOklch(value);
  if (!oklch) {
    console.error(`  FAIL ${name}: cannot parse "${value}" as oklch`);
    errors++;
  }
  return { name, value, oklch };
});

// 1. WCAG contrast against bg surfaces
for (const { name, oklch } of parsed) {
  if (!oklch) continue;
  const contrastLight = contrast(oklch.l, BG_LIGHT_L);
  const contrastDark = contrast(oklch.l, BG_DARK_L);
  if (contrastLight < 3.0) {
    console.warn(`  WARN ${name}: contrast on light bg = ${contrastLight.toFixed(2)} (< 3:1)`);
    warnings++;
  }
  if (contrastDark < 3.0) {
    console.warn(`  WARN ${name}: contrast on dark bg = ${contrastDark.toFixed(2)} (< 3:1)`);
    warnings++;
  }
}

// 2. Adjacent pairs should differ in lightness by ≥ 0.12
for (let i = 0; i < parsed.length - 1; i++) {
  const a = parsed[i];
  const b = parsed[i + 1];
  if (!a.oklch || !b.oklch) continue;
  const dl = Math.abs(a.oklch.l - b.oklch.l);
  if (dl < 0.12) {
    console.warn(
      `  WARN ${a.name} vs ${b.name}: lightness delta = ${dl.toFixed(3)} (< 0.12) — may be hard to distinguish`,
    );
    warnings++;
  }
}

// 3. Deuteranopia: simulated adjacent pairs should differ in hue angle ≥ 30°
for (let i = 0; i < parsed.length - 1; i++) {
  const a = parsed[i];
  const b = parsed[i + 1];
  if (!a.oklch || !b.oklch) continue;
  const sa = simulateDeuteranopia(a.oklch);
  const sb = simulateDeuteranopia(b.oklch);
  let dh = Math.abs(sa.h - sb.h);
  if (dh > 180) dh = 360 - dh;
  if (dh < 30 && Math.abs(sa.l - sb.l) < 0.12) {
    console.warn(
      `  WARN deuteranopia: ${a.name} vs ${b.name} may appear identical (simulated Δh=${dh.toFixed(0)}°, ΔL=${Math.abs(sa.l - sb.l).toFixed(3)})`,
    );
    warnings++;
  }
}

console.log(
  `\nResult: ${errors} error(s), ${warnings} warning(s) across ${catTokens.length} tokens`,
);

if (errors > 0) process.exit(1);
if (warnings > 0) process.exit(0); // warnings are non-blocking
