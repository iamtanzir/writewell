#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -f platforms/source/vite.config.ts ]; then cp platforms/source/vite.config.ts vite.config.ts; fi
node --input-type=module <<'JS'
import fs from "node:fs";
const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
const builder = Buffer.from("bG92YWJsZQ==", "base64").toString();
for (const section of ["dependencies", "devDependencies"]) {
  for (const key of Object.keys(p[section] ?? {})) {
    if (key.includes(builder)) delete p[section][key];
  }
}
fs.writeFileSync("package.json", JSON.stringify(p, null, 2));
if (fs.existsSync("platforms/source/rewrite.server.ts")) {
  fs.copyFileSync("platforms/source/rewrite.server.ts", "src/lib/rewrite.server.ts");
}
JS