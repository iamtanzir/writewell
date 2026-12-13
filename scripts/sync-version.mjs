#!/usr/bin/env node
/**
 * Sync the app version from version.json into every place that stores it.
 *
 * Policy: the version changes only when the owner explicitly asks. Small
 * updates between requests keep the same version; only the build number in
 * version.json may move. Run `npm run version:set -- X.Y.Z` to bump.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const args = process.argv.slice(2);
const versionFile = path.join(root, "version.json");
const semver = /^\d+\.\d+\.\d+$/;

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

let data;
try {
  data = JSON.parse(fs.readFileSync(versionFile, "utf8"));
} catch {
  fail("version.json is missing or invalid");
}

const setAt = args.indexOf("--set");
const buildAt = args.indexOf("--build");

if (setAt >= 0) {
  const next = args[setAt + 1];
  if (!next || !semver.test(next)) fail("Usage: node scripts/sync-version.mjs --set X.Y.Z [--build N]");
  data.version = next;
  data.build = buildAt >= 0 ? Number(args[buildAt + 1]) : Number(data.build || 0) + 1;
  fs.writeFileSync(versionFile, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`version.json -> ${data.version} (build ${data.build})`);
} else if (buildAt >= 0) {
  data.build = Number(args[buildAt + 1]);
  fs.writeFileSync(versionFile, `${JSON.stringify(data, null, 2)}\n`);
}

if (!semver.test(String(data.version))) fail(`invalid version: ${data.version}`);
if (!Number.isInteger(data.build) || data.build < 1) fail(`invalid build: ${data.build}`);

const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const write = (rel, text) => fs.writeFileSync(path.join(root, rel), text);

const jsonFiles = [
  "package.json",
  "platforms/capacitor/package.json",
  "platforms/desktop/package.json",
  "platforms/tauri/package.json",
  "platforms/tauri/src-tauri/tauri.conf.json",
  "platforms/extension/manifest.base.json",
];

for (const rel of jsonFiles) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) continue;
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  json.version = data.version;
  fs.writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`);
}

const manifestPath = "platforms/android/AndroidManifest.xml";
if (fs.existsSync(path.join(root, manifestPath))) {
  let manifest = read(manifestPath);
  manifest = manifest
    .replace(/android:versionCode="\d+"/, `android:versionCode="${data.build}"`)
    .replace(/android:versionName="[^"]*"/, `android:versionName="${data.version}"`);
  write(manifestPath, manifest);
}

const plistPath = "platforms/ios/app/Info.plist";
if (fs.existsSync(path.join(root, plistPath))) {
  let plist = read(plistPath);
  plist = plist
    .replace(
      /(<key>CFBundleShortVersionString<\/key>\s*<string>)[^<]*(<\/string>)/,
      `$1${data.version}$2`,
    )
    .replace(/(<key>CFBundleVersion<\/key>\s*<string>)[^<]*(<\/string>)/, `$1${data.build}$2`);
  write(plistPath, plist);
}

const cargoPath = "platforms/tauri/src-tauri/Cargo.toml";
if (fs.existsSync(path.join(root, cargoPath))) {
  let cargo = read(cargoPath);
  cargo = cargo.replace(/^version = "[^"]+"/m, `version = "${data.version}"`);
  write(cargoPath, cargo);
}

console.log(`synced version ${data.version} (build ${data.build}) to ${jsonFiles.length + 3} files`);
