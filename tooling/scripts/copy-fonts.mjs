#!/usr/bin/env node
/**
 * Copies WOFF2 font files from installed @fontsource packages
 * into dist/fonts/ so the fonts.css and fonts-ja.css imports resolve.
 *
 * Run as part of `pnpm build:fonts` in packages/cartridge.
 */
import { cpSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = join(__dirname, "../../packages/cartridge");
const distFonts = join(pkgRoot, "dist/fonts");

// (package, subdirectory, output file pattern)
const sources = [
  {
    pkg: "@fontsource/dela-gothic-one",
    files: [{ src: "files/dela-gothic-one-latin-400-normal.woff2", dest: "dela-gothic-one-400.woff2" }],
  },
  {
    pkg: "@fontsource-variable/m-plus-rounded-1c",
    files: [{ src: "files/m-plus-rounded-1c-latin-variable-wghtOnly-normal.woff2", dest: "m-plus-rounded-1c-vf.woff2" }],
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
if (missing > 0) process.exit(1);
