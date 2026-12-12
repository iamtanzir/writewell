#!/usr/bin/env node
// Project guard: sparkle imagery is banned in Writewell, permanently.
//
// Two things are rejected:
//   1. Sparkle characters in any tracked text file (✨, ✦, ✳, ✴, ❈, ...).
//   2. Sparkle / magic-wand icon components from any icon set
//      (Sparkles, Sparkle, Wand, Wand2, WandSparkles) in source files.
//
// Runs automatically before `npm test` (see the "pretest" script) and therefore
// before every release build. Do not weaken it without the owner's approval.
import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative } from "node:path";

const SPARKLE_POINTS = [0x2728, 0x2727, 0x2733, 0x2734, 0x2748, 0x1f4ab];
const SPARKLE_CHARS = SPARKLE_POINTS.map((point) => String.fromCodePoint(point));
const SPARKLE_LABELS = SPARKLE_POINTS.map((point) => `U+${point.toString(16).toUpperCase()}`);

// Icon names that draw sparkles or a "magic wand". Matched as whole words.
const SPARKLE_ICON = /\b(?:Sparkles?|Wand|Wand2|WandSparkles|MagicWand)\b/;

const ROOT = process.cwd();
const SELF = "scripts/check-no-sparkle.mjs";
const SKIP_DIRS = new Set([
  ".git",
  ".jj",
  ".output",
  ".tanstack",
  "coverage",
  "dist",
  "dist-standalone",
  "node_modules",
  "release",
  "target",
]);
const TEXT_EXT = new Set([
  ".cjs",
  ".css",
  ".example",
  ".html",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".plist",
  ".py",
  ".rb",
  ".sh",
  ".svg",
  ".toml",
  ".ts",
  ".tsx",
  ".txt",
  ".xml",
  ".yaml",
  ".yml",
]);
const CODE_EXT = new Set([".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx"]);

const offenders = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(file);
      continue;
    }
    if (!entry.isFile()) continue;
    const rel = relative(ROOT, file).replace(/\\/g, "/");
    if (rel === SELF) continue;
    const ext = extname(entry.name).toLowerCase();
    if (!TEXT_EXT.has(ext)) continue;

    const text = readFileSync(file, "utf8");
    const found = [];

    SPARKLE_CHARS.forEach((char, index) => {
      if (text.includes(char)) found.push(`sparkle character ${SPARKLE_LABELS[index]}`);
    });

    if (CODE_EXT.has(ext)) {
      const lines = text.split(/\r?\n/);
      lines.forEach((line, index) => {
        if (SPARKLE_ICON.test(line)) {
          found.push(`sparkle icon on line ${index + 1}: ${line.trim().slice(0, 90)}`);
        }
      });
    }

    if (found.length > 0) offenders.push({ rel, found });
  }
}

walk(ROOT);

if (offenders.length > 0) {
  console.error("Sparkle imagery is banned in Writewell. Remove it from:");
  for (const { rel, found } of offenders) {
    console.error(`  - ${rel}`);
    for (const item of found) console.error(`      ${item}`);
  }
  console.error("\nUse a plain, literal icon instead (PenLine, Check, CheckCheck, FileText, RefreshCw, ...).");
  process.exit(1);
}

console.log(`OK: no sparkle characters (${SPARKLE_LABELS.join(", ")}) or sparkle icons found.`);
