# Writewell — All Platform Builds

100% free. Developer: **Tanzir Ahmed** — https://github.com/iamtanzir

**Support for Buying Coffee:** https://www.supportkori.com/tanzirahmed

Licensed under AGPL-3.0-or-later. Clean source and separate platform downloads are included.

## Install

- **Android 7+:** `Writewell-Android.apk` is a real Capacitor APK, debug-signed for sideloading. Allow installation from your browser. It is not a Play Store package. Previous versions signed with a different key must be uninstalled first.
- **iPhone/iPad (iOS 14+):** `Writewell-iOS.ipa` is a real Capacitor physical-device build, **unsigned**. Sign/install with AltStore, Sideloadly or your Apple Developer account. It cannot be installed by simply tapping the file. Safari → Share → Add to Home Screen is still an alternative.
- **Windows 10/11 x64:** `Writewell-Setup.exe` installs the Tauri app and WebView2 if needed. `Writewell-Portable.exe` and the ZIP require WebView2 already installed. Unsigned applications may show SmartScreen warnings.
- **macOS:** use the arm64 DMG for Apple Silicon or x64 DMG for Intel. Drag Writewell to Applications. Unsigned apps may need right-click → Open. ZIP app bundles are also included.
- **Linux x64:** make the AppImage executable and launch, or install the Debian/Ubuntu .deb. Packages are built on Ubuntu 22.04; older/incompatible distributions are not guaranteed. The raw tarball needs GTK/WebKit libraries installed separately.
- **Browsers:** Chromium-family and Firefox extension ZIPs are included. Unpack Chromium ZIP and use Load unpacked; Firefox uses about:debugging for temporary installation. Safari extension distribution requires separate Apple tooling/signing; use the website in Safari meanwhile.

## What works and what requires internet

All native apps bundle the same editor, corrections, languages, score and copying. Capacitor uses native HTTP/clipboard/browser plugins; Tauri uses a fixed HTTPS grammar command and restricted clipboard/link permissions. Grammar checking requires internet and is subject to the free LanguageTool service's limits. The AI rewrite is currently website-only; native packages do not contain provider secrets.

Release automation compiles on the matching OS and checks package contents and checksums. These checks are **not** physical-device testing, store certification or a guarantee of compatibility with every operating system. Capacitor and Tauri support the listed platforms, not every mobile/PC operating system. Switching from Electron does not migrate its local storage.