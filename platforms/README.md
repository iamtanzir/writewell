# Writewell platform packages

All packages share one app shell (`src/standalone/`), built with
`bash scripts/build-standalone.sh` into `dist-standalone/`. It checks text
directly with the free LanguageTool service, so every package is 100% free.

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
- Safari: on a Mac with Xcode run
  `xcrun safari-web-extension-converter release/extension/chromium` and build the generated project.
