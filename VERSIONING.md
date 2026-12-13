# Versioning Policy

Current app version: **2.0.0** (build 2).

## Rule

The version changes **only when the owner explicitly asks for a version
update**. Small fixes and weekly updates keep the same version; they may
increase the build number, but the displayed version stays the same.

Do not bump the version as part of routine ci, formatting, copy or layout
work. Do not invent a new version in a pull request unless the request
includes the new number.

## Single source of truth

`version.json` at the repository root:

```json
{ "version": "2.0.0", "build": 2 }
```

The UI reads it through `src/lib/version.ts` and shows `v2.0.0` in the
footer (site and all native shells).

## Bumping the version

Only after an explicit request:

```bash
npm run version:set -- 2.1.0
```

This updates `version.json` (version and build), then syncs:

- `package.json` and the desktop, Tauri, Capacitor and extension manifests
- `platforms/android/AndroidManifest.xml` (`versionName`, `versionCode`)
- `platforms/ios/app/Info.plist` (`CFBundleShortVersionString`, `CFBundleVersion`)
- `platforms/tauri/src-tauri/tauri.conf.json`
- `platforms/tauri/src-tauri/Cargo.toml` (package version)
- `platforms/extension/manifest.base.json`

Build scripts must read the version from `version.json` — never hardcode it
(the Safari build once shipped `MARKETING_VERSION=2.0.0` literally, which
silently froze its version and left its build number at the Xcode default).

Use `npm run version:sync` to re-apply the current version without bumping.

## Android and iOS builds

`scripts/build-capacitor.sh` reads `version.json`:

- Android: rewrites `versionCode` and `versionName` in the generated
  `android/app/build.gradle` after `npx cap add android`.
- iOS: passes `MARKETING_VERSION` and `CURRENT_PROJECT_VERSION` to `xcodebuild`.

The custom WebView APK (`scripts/build-android.sh`) reads the synced
`platforms/android/AndroidManifest.xml`.

## Release tags

Release tags use the app version: `v2.0.0`. A new build of the same app
version replaces the assets on that tag (and keeps `releases/latest/download/*`
links working) instead of creating a new tag. The release title and notes
also show the app version from `version.json`.

## Preventing recurrence

Version mistakes must be impossible to ship, not just unlikely:

- **Drift check (CI):** the release workflow's core job re-runs
  `sync-version.mjs` and fails if `git diff` is non-empty, so committed files
  can never disagree with `version.json`.
- **Publish gate:** `scripts/verify-release.py` asserts that every artifact
  carries the `version.json` version internally — APK `versionName`, iOS and
  macOS `CFBundleShortVersionString`, Windows PE version, Linux deb control
  version, Safari and extension manifest versions, and the source zip's
  `version.json`. Publication aborts on any mismatch.
- **No stale binaries in the repo:** download buttons always fetch from
  `releases/latest/download/*`. Prebuilt artifacts under `public/downloads/`
  were removed (they served an outdated APK), and the source-zip check in
  `verify-release.py` rejects any `.apk` or `public/downloads/` content.
- **Release cleanliness:** only version tags (`vX.Y.Z`) stay published. The
  publish job deletes legacy run-id releases (`native-*`, `build-*`) and
  their tags automatically. Earlier version releases (e.g. `v1.0.0-delivery`)
  are kept but retitled to include their version.
- **No hardcoded versions:** every build script reads `version.json`
  (`build-capacitor.sh`, `build-safari.sh`, `build-android.sh` via the synced
  manifest, and the Tauri/Capacitor configs via `sync-version.mjs`).
