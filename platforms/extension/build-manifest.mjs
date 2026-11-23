// Writes manifest.json for one browser family: node build-manifest.mjs <chromium|firefox> <outDir>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [target, outDir] = process.argv.slice(2);
const base = JSON.parse(readFileSync(new URL("./manifest.base.json", import.meta.url), "utf8"));
const manifest =
  target === "firefox"
    ? {
        ...base,
        background: { scripts: ["background.js"] },
        browser_specific_settings: { gecko: { id: "writewell@tanzirahmed", strict_min_version: "115.0" } },
      }
    : { ...base, background: { service_worker: "background.js" } };
writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
