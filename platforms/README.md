# Writewell platform packages

Native releases use **Capacitor 7** for Android/iOS and **Tauri 2** for Windows/macOS/Linux. Supported targets are Android 7+, iOS 14+, Windows 10/11, macOS 10.15+ and compatible x64 Linux distributions, not every operating system. Checking needs internet; no API key or paid service is bundled.

All packages share one app shell (`src/standalone/`), built with
`bash scripts/build-standalone.sh` into `dist-standalone/`. It checks text
directly with the free LanguageTool service, so every package is 100% free.

## Current native release builds

```sh
npm install
bash scripts/build-standalone.sh
bash scripts/build-capacitor.sh android # JDK 21, Android SDK 35
bash scripts/build-capacitor.sh ios     # macOS, Xcode, CocoaPods (xcarchive + IPA)
bash scripts/build-safari.sh            # macOS, Xcode (Safari Web Extension)
bash scripts/build-tauri.sh x86_64-pc-windows-msvc
bash scripts/build-tauri.sh aarch64-apple-darwin
bash scripts/build-tauri.sh x86_64-apple-darwin
bash scripts/build-tauri.sh x86_64-unknown-linux-gnu
```

Build Tauri on the matching OS with Rust and the [OS prerequisites](https://v2.tauri.app/start/prerequisites/). Windows installers provision WebView2; the portable EXE needs it installed. Linux packages are built on Ubuntu 22.04 and need a compatible distribution; the raw tarball also needs GTK/WebKit system libraries. The .deb installs these dependencies.

Capacitor generates native projects in temporary staging, bundles the shared checker, and uses native HTTP, browser links and clipboard. Android APKs currently use debug signing for sideloading (not Play Store release signing). A persistent owner-controlled keystore is needed for reliable app updates. iOS IPA is compiled for physical devices but unsigned: it needs Apple signing through a sideloading tool or the owner's Apple Developer account. Store publication and signing are not automatic.

Tauri apps are code-signed (and notarized on macOS) when the signing secrets in `SIGNING.md` are set; without them they are unsigned and can trigger OS warnings. Replacing Electron changes the storage origin; no old local app data is migrated. AI rewrite remains website-only because provider credentials must never ship in a native app. Browser extensions keep their existing build and capabilities.

## Legacy packaging

The following scripts and folders remain for previous releases; the release workflow no longer builds them.

| Folder | What it is | Build |
|---|---|---|
| `standalone/` | Build config for the shared app shell | `scripts/build-standalone.sh` |
| `desktop/` | Electron app for Windows, macOS, Linux | `scripts/build-desktop.sh` (zips), `scripts/build-installers.sh win/mac/linux` (.exe/.dmg/AppImage/.deb) |
| `extension/` | Manifest V3 extension (Chromium + Firefox) | `scripts/build-extension.sh` |
| `android/` | Native Android WebView app (no Gradle needed) | `scripts/build-android.sh` |
| `ios/` | iPhone / iPad instructions | `scripts/build-ios.sh` on macOS (unsigned .ipa) |
| `icons/` | App icons in every size | — |

## Android requirements

- JDK 17 (`JAVA_HOME`)
- Android SDK with `platforms;android-34` and `build-tools;34.0.0` (`ANDROID_SDK_ROOT`)
- Optional: your own signing key via `ANDROID_KEYSTORE` and `ANDROID_KEYSTORE_PASS`.
  Without it the script creates `platforms/android/writewell-release.keystore`.
  Keep that file safe and private — updates must be signed with the same key.

## Desktop notes

- The apps are not code-signed. Windows SmartScreen and macOS Gatekeeper show a
  warning the first time; choose "Run anyway" / right-click → Open.
- To sign them, add your certificates to `@electron/packager` (`--osx-sign`, etc.).

## Browser stores

- Chrome Web Store / Edge Add-ons / Opera: upload `Writewell-Extension-chromium.zip`.
- Firefox Add-ons (AMO): upload `Writewell-Extension-firefox.zip`.
- Safari: on a Mac with Xcode run `bash scripts/build-safari.sh` after the standalone build;
  it outputs `release/safari/Writewell-Extension-safari-macOS.zip`.
