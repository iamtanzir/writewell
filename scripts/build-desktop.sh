#!/usr/bin/env bash
# Packages the desktop app for Windows, macOS (Apple Silicon + Intel) and Linux
# into release/desktop/. Needs internet access to download Electron.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
OUT="$ROOT/release/desktop"
WORK="${WORK_DIR:-/tmp/writewell-desktop}"
rm -rf "$OUT" "$WORK" && mkdir -p "$OUT" "$WORK/src/app"
cp platforms/desktop/main.cjs platforms/desktop/package.json "$WORK/src/"
cp -r dist-standalone/. "$WORK/src/app/"
cd "$WORK"
npm init -y >/dev/null
npm install --no-audit --no-fund --silent electron@33 @electron/packager@18
ELECTRON_VERSION=$(node -p "require('electron/package.json').version")
pack() { # platform arch icon
  npx @electron/packager src Writewell --platform="$1" --arch="$2" --electron-version="$ELECTRON_VERSION" \
    --out=build --overwrite --app-copyright="Tanzir Ahmed" ${3:+--icon="$3"} >/dev/null
}
pack win32 x64 ""
pack linux x64 "$ROOT/platforms/icons/icon-512.png"
pack darwin arm64 "$ROOT/platforms/icons/icon.icns"
pack darwin x64 "$ROOT/platforms/icons/icon.icns"
cd build
zip -qry "$OUT/Writewell-Windows-x64.zip" Writewell-win32-x64
tar czf "$OUT/Writewell-Linux-x64.tar.gz" Writewell-linux-x64
zip -qry "$OUT/Writewell-macOS-AppleSilicon.zip" Writewell-darwin-arm64
zip -qry "$OUT/Writewell-macOS-Intel.zip" Writewell-darwin-x64
echo "Desktop apps: $OUT"
