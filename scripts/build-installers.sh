#!/usr/bin/env bash
# Builds real installers into release/installers/:
#   win   -> Writewell-Setup.exe, Writewell-Portable.exe   (run on Windows)
#   mac   -> Writewell-macOS-arm64.dmg, Writewell-macOS-x64.dmg (run on macOS)
#   linux -> Writewell-Linux-x86_64.AppImage, Writewell-Linux-amd64.deb
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
TARGET="${1:?usage: build-installers.sh win|mac|linux}"
OUT="$ROOT/release/installers"
WORK="${WORK_DIR:-${RUNNER_TEMP:-/tmp}/writewell-installers}"
rm -rf "$WORK" && mkdir -p "$OUT" "$WORK/app" "$WORK/build"
cp platforms/desktop/main.cjs platforms/desktop/package.json platforms/desktop/electron-builder.json "$WORK/"
cp -r dist-standalone/. "$WORK/app/"
cp platforms/icons/icon.ico platforms/icons/icon.icns "$WORK/build/"
cp platforms/icons/icon-512.png "$WORK/build/icon.png"
cd "$WORK"
npm install --no-audit --no-fund --save-dev electron@33 electron-builder@25
export CSC_IDENTITY_AUTO_DISCOVERY=false
npx electron-builder --config electron-builder.json "--$TARGET"
cp dist-installers/Writewell-* "$OUT/"
rm -f "$OUT"/*.blockmap
ls -la "$OUT"
