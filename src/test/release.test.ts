import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { DEVELOPER } from "@/lib/credits";
import { APP_VERSION, APP_VERSION_LABEL } from "@/lib/version";
import pkg from "../../package.json";
import versionInfo from "../../version.json";

// Resolve from the repository root explicitly: the jsdom test environment
// replaces the global URL class, so `new URL(relative, import.meta.url)` is
// not reliable for filesystem paths here.
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (relative: string) => readFileSync(resolve(ROOT, relative), "utf8");

describe("release integrity", () => {
  it("shows the version from version.json and keeps package.json in sync", () => {
    expect(APP_VERSION).toBe(versionInfo.version);
    expect(APP_VERSION_LABEL).toBe(`v${versionInfo.version}`);
    expect(pkg.version).toBe(versionInfo.version);
  });

  it("downloads builds from the latest release instead of a pinned tag", () => {
    const source = read("src/components/PlatformsSection.tsx");
    expect(source).toContain("/latest/download/");
    expect(source).not.toMatch(/releases\/download\/v\d/);
  });

  it("ships a raster social preview image referenced by absolute URLs", () => {
    const root = read("src/routes/__root.tsx");
    for (const tag of ["og:image", "og:image:width", "og:image:height", "twitter:image"]) {
      expect(root).toContain(tag);
    }
    const png = resolve(ROOT, "public/og-image.png");
    expect(existsSync(png)).toBe(true);
    // PNG magic bytes: social crawlers reject the SVG banners.
    expect(readFileSync(png).subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  });

  it("keeps the documented live URL in step with the deployed site", () => {
    expect(DEVELOPER.site).toMatch(/^https:\/\/[a-z0-9.-]+\.workers\.dev$/);
    for (const doc of ["README.md", "PRODUCT.md"]) {
      expect(read(doc)).toContain(DEVELOPER.site);
    }
  });
});
