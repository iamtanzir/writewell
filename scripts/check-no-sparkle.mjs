#!/usr/bin/env node
// Project guard: the sparkle emoji (U+2728) is banned in Writewell.
// Runs automatically before `npm test` (see the "pretest" script).
import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative } from "node:path";

const SPARKLE = "\u2728";
const ROOT = process.cwd();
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

const offenders = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(file);
      continue;
    }
    if (!entry.isFile()) continue;
    if (!TEXT_EXT.has(extname(entry.name).toLowerCase())) continue;
    if (readFileSync(file, "utf8").includes(SPARKLE)) {
      offenders.push(relative(ROOT, file));
    }
  }
}

walk(ROOT);

if (offenders.length > 0) {
  console.error(`The sparkle emoji (${SPARKLE}) is banned in this project. Remove it from:`);
  for (const file of offenders) console.error(`  - ${file}`);
  process.exit(1);
}

console.log(`OK: no sparkle emoji (${SPARKLE}) found.`);
