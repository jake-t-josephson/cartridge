#!/usr/bin/env node
/**
 * Copies WOFF2 font files from installed @fontsource packages
 * into dist/fonts/ so the fonts.css and fonts-ja.css imports resolve.
 *
 * Run as part of `pnpm build:fonts` in packages/cartridge.
 */
import { cpSync, mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = join(__dirname, "../../packages/cartridge");
const distFonts = join(pkgRoot, "dist/fonts");

// Output names must match the src: url() paths in fonts.css / fonts-ja.css
const sources = [
  {
    pkg: "@fontsource/dela-gothic-one",
    files: [
      { src: "files/dela-gothic-one-latin-400-normal.woff2", dest: "dela-gothic-one-latin.woff2" },
    ],
  },
  {
    pkg: "@fontsource/m-plus-rounded-1c",
    files: [
      { src: "files/m-plus-rounded-1c-latin-500-normal.woff2", dest: "m-plus-rounded-1c-500-latin.woff2" },
      { src: "files/m-plus-rounded-1c-latin-700-normal.woff2", dest: "m-plus-rounded-1c-700-latin.woff2" },
      { src: "files/m-plus-rounded-1c-latin-800-normal.woff2", dest: "m-plus-rounded-1c-800-latin.woff2" },
    ],
  },
];

mkdirSync(distFonts, { recursive: true });

let copied = 0;
let missing = 0;

for (const { pkg, files } of sources) {
  const pkgDir = join(pkgRoot, "node_modules", pkg);
  if (!existsSync(pkgDir)) {
    console.warn(`  WARN ${pkg} not installed — skipping`);
    missing++;
    continue;
  }
  for (const { src, dest } of files) {
    const srcPath = join(pkgDir, src);
    const destPath = join(distFonts, dest);
    if (!existsSync(srcPath)) {
      console.warn(`  WARN ${srcPath} not found — skipping`);
      missing++;
      continue;
    }
    cpSync(srcPath, destPath);
    console.log(`  OK  ${pkg}/${src} → dist/fonts/${dest}`);
    copied++;
  }
}

console.log(`\nCopied ${copied} font file(s), ${missing} missing/skipped`);

// Fix font url() paths in CSS output: lightningcss preserves source-relative
// "../fonts/" paths, but the dist files need "./fonts/" relative to dist/.
const cssFiles = ["dist/styles.css", "dist/fonts.css"].map((f) => join(pkgRoot, f));
for (const cssPath of cssFiles) {
  if (!existsSync(cssPath)) continue;
  const before = readFileSync(cssPath, "utf8");
  const after = before.replaceAll("url(../fonts/", "url(./fonts/");
  if (before !== after) {
    writeFileSync(cssPath, after);
    console.log(`  OK  Fixed font paths in ${cssPath.replace(pkgRoot + "/", "")}`);
  }
}

if (missing > 0) process.exit(1);
