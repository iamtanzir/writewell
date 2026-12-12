"""Writes the release notes / START-HERE guide, describing each platform as
signed or unsigned based on which signing secrets the release was built with.
Usage: release-notes.py <out.md>  (reads WINDOWS_SIGNED, MACOS_SIGNED,
MACOS_NOTARIZED, IOS_SIGNED, SAFARI_SIGNED as "true"/"false")."""
import os
import sys
import json

flag = lambda name: os.environ.get(name, "false").lower() == "true"
win, mac, notarized, ios, safari = (flag(n) for n in ("WINDOWS_SIGNED", "MACOS_SIGNED", "MACOS_NOTARIZED", "IOS_SIGNED", "SAFARI_SIGNED"))

windows = (
    "`Writewell-Setup.exe` installs the app (and WebView2 if needed). The installer, portable EXE and ZIP are code-signed by the developer."
    if win else
    "`Writewell-Setup.exe` installs the app (and WebView2 if needed). This build is not code-signed yet, so SmartScreen may ask you to choose More info → Run anyway."
)
macos = (
    "Use the arm64 DMG for Apple Silicon or the x64 DMG for Intel and drag Writewell to Applications. Signed with Developer ID and notarized by Apple, so it opens normally."
    if mac and notarized else
    "Use the arm64 DMG for Apple Silicon or the x64 DMG for Intel and drag Writewell to Applications. Signed with Developer ID (not notarized), so the first launch may need right-click → Open."
    if mac else
    "Use the arm64 DMG for Apple Silicon or the x64 DMG for Intel and drag Writewell to Applications. This build is not signed yet, so the first launch needs right-click → Open."
)
iphone = (
    "`Writewell-iOS.ipa` is a signed Capacitor app for the devices registered in the developer's provisioning profile. `Writewell-iOS.xcarchive.zip` is the Xcode archive."
    if ios else
    "`Writewell-iOS.ipa` is a Capacitor app built from the Xcode archive (`Writewell-iOS.xcarchive.zip`). It is not signed yet: install it with AltStore or Sideloadly, which sign it with your Apple ID. Safari → Share → Add to Home Screen also works."
)
safari_text = (
    "`Writewell-Extension-safari-macOS.zip` (Safari 16.4+, macOS): unzip, move Writewell.app to Applications, open it once, then enable Writewell in Safari → Settings → Extensions. Signed and notarized."
    if safari else
    "`Writewell-Extension-safari-macOS.zip` (Safari 16.4+, macOS): unzip, open Writewell.app once, turn on Safari → Settings → Advanced → Show features for web developers, then Develop → Allow Unsigned Extensions, and enable Writewell in Safari → Settings → Extensions. Not signed yet, so the unsigned-extension setting resets when Safari restarts."
)

notes = f"""# Writewell — All Platform Builds

**Version:** v{json.load(open("version.json", encoding="utf-8"))["version"]}

100% free. Developer: **Tanzir Ahmed** — https://github.com/iamtanzir

**Support for Buying Coffee:** https://www.supportkori.com/tanzirahmed

Licensed under AGPL-3.0-or-later. Clean source and separate platform downloads are included.

## Install

- **Android 7+:** `Writewell-Android.apk` is a Capacitor APK for sideloading. Allow installation from your browser. Uninstall versions signed with a different key first.
- **iPhone/iPad (iOS 14+):** {iphone}
- **Windows 10/11 x64:** {windows}
- **macOS:** {macos}
- **Linux x64:** make the AppImage executable and launch it, or install the .deb on Debian/Ubuntu. The raw tarball needs GTK/WebKit libraries installed.
- **Chrome, Edge, Brave, Opera, Vivaldi:** unzip `Writewell-Extension-chromium.zip` and use Load unpacked.
- **Firefox:** `Writewell-Extension-firefox.zip` via about:debugging → Load Temporary Add-on.
- **Safari:** {safari_text}

## Good to know

Grammar checking needs internet and uses the free LanguageTool service. The AI rewrite is website-only; native packages contain no secrets. Release automation compiles on the matching OS and checks package contents, signatures and checksums; that is not physical-device testing or store certification.
"""
with open(sys.argv[1], "w", encoding="utf-8") as f:
    f.write(notes)
print(notes)
