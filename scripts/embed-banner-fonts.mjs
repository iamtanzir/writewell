// Builds a self-contained SVG: downloads the webfonts used by the artwork,
// embeds them as base64 @font-face rules, and strips the Google Fonts @import
// so the file renders identically inside <img> (GitHub README, docs, etc.).
import { readFileSync, writeFileSync } from "node:fs";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const CSS_URL = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700..800&family=Figtree:wght@400..700&display=swap";

const targets = process.argv.slice(2);
if (!targets.length) {
  console.error("usage: node embed-banner-fonts.mjs <svg> [...]");
  process.exit(1);
}

const css = await (await fetch(CSS_URL, { headers: { "User-Agent": UA } })).text();

// Split into "/* subset */ @font-face {...}" pairs and keep the latin subset.
const blocks = [...css.matchAll(/\/\*\s*([a-z0-9-]+)\s*\*\/\s*(@font-face\s*\{[^}]*\})/gi)]
  .map(([, subset, rule]) => ({ subset, rule }))
  .filter((b) => b.subset === "latin");

if (!blocks.length) {
  console.error("no latin @font-face blocks found in Google CSS");
  process.exit(1);
}

let embedded = "";
for (const { rule } of blocks) {
  const family = /font-family:\s*'([^']+)'/.exec(rule)[1];
  const weight = /font-weight:\s*([^;]+);/.exec(rule)[1].trim();
  const style = /font-style:\s*([^;]+);/.exec(rule)[1].trim();
  const url = /url\((https:[^)]+\.woff2)\)/.exec(rule)[1];
  const bytes = Buffer.from(await (await fetch(url, { headers: { "User-Agent": UA } })).arrayBuffer());
  const b64 = bytes.toString("base64");
  console.log(`${family} ${style} ${weight} — ${(bytes.length / 1024).toFixed(1)} KiB`);
  embedded +=
    `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:swap;` +
    `src:url(data:font/woff2;base64,${b64}) format('woff2');}\n`;
}

for (const file of targets) {
  const svg = readFileSync(file, "utf8");
  if (!svg.includes("@import")) {
    console.log(`${file}: no @import, skipped`);
    continue;
  }
  const cleaned = svg.replace(/\s*@import url\("[^"]*"\);\n?/, "\n      " + embedded.replace(/\n/g, "\n      "));
  writeFileSync(file, cleaned, "utf8");
  console.log(`${file}: embedded ${blocks.length} faces, ${(cleaned.length / 1024).toFixed(1)} KiB`);
}
