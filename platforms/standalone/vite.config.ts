// Builds the offline-shell web app used by the desktop, Android and extension
// packages. Output is a classic (non-module) script with relative paths so it
// loads from file://, android_asset and extension URLs alike.
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

function classicScripts(): Plugin {
  return {
    name: "writewell-classic-scripts",
    enforce: "post",
    transformIndexHtml(html) {
      return html
        .replace(/<script type="module" crossorigin/g, "<script defer")
        .replace(/<script type="module"/g, "<script defer")
        .replace(/(<link rel="stylesheet") crossorigin/g, "$1");
    },
  };
}

export default defineConfig({
  root: here("."),
  base: "./",
  publicDir: here("../icons"),
  plugins: [tsConfigPaths({ projects: [here("../../tsconfig.json")] }), tailwindcss(), react(), classicScripts()],
  build: {
    outDir: here("../../dist-standalone"),
    emptyOutDir: true,
    modulePreload: false,
    rollupOptions: {
      output: { format: "iife", inlineDynamicImports: true },
    },
  },
});
