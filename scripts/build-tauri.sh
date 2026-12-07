#!/usr/bin/env bash
# Build on the matching OS with Rust and the Tauri system prerequisites installed.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
TARGET="${1:?usage: build-tauri.sh <rust-target>}"
OUT="$ROOT/release/native-desktop"
mkdir -p "$OUT"
# Tauri signs and notarizes macOS builds when these are set; empty values must be unset.
for v in APPLE_CERTIFICATE APPLE_CERTIFICATE_PASSWORD APPLE_SIGNING_IDENTITY APPLE_ID APPLE_PASSWORD APPLE_TEAM_ID; do
  [ -n "${!v:-}" ] || unset "$v"
done
cd platforms/tauri
npm install --no-audit --no-fund
npx tauri build --target "$TARGET"
BUILD="$PWD/src-tauri/target/$TARGET/release"
case "$TARGET" in
  x86_64-pc-windows-msvc)
    cp "$BUILD"/bundle/nsis/*.exe "$OUT/Writewell-Setup.exe"
    cp "$BUILD/writewell.exe" "$OUT/Writewell-Portable.exe"
    if [ -n "${WINDOWS_CERT_THUMBPRINT:-}" ]; then
      SIGNTOOL="$(ls "/c/Program Files (x86)/Windows Kits/10/bin/"*/x64/signtool.exe | sort -V | tail -n1)"
      for exe in "$BUILD/writewell.exe" "$OUT/Writewell-Portable.exe" "$OUT/Writewell-Setup.exe"; do
        "$SIGNTOOL" sign //sha1 "$WINDOWS_CERT_THUMBPRINT" //fd sha256 //tr http://timestamp.digicert.com //td sha256 "$exe"
      done
    fi
    python3 - "$BUILD/writewell.exe" "$OUT/Writewell-Windows-x64.zip" <<'PY'
import sys, zipfile
with zipfile.ZipFile(sys.argv[2], 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(sys.argv[1], 'Writewell.exe')
PY
    ;;
  aarch64-apple-darwin|x86_64-apple-darwin)
    if [ "$TARGET" = aarch64-apple-darwin ]; then ARCH=arm64; LABEL=AppleSilicon; else ARCH=x64; LABEL=Intel; fi
    cp "$BUILD"/bundle/dmg/*.dmg "$OUT/Writewell-macOS-$ARCH.dmg"
    (cd "$BUILD/bundle/macos" && zip -qry "$OUT/Writewell-macOS-$LABEL.zip" Writewell.app)
    ;;
  x86_64-unknown-linux-gnu)
    cp "$BUILD"/bundle/appimage/*.AppImage "$OUT/Writewell-Linux-x86_64.AppImage"
    cp "$BUILD"/bundle/deb/*.deb "$OUT/Writewell-Linux-amd64.deb"
    (cd "$BUILD" && tar czf "$OUT/Writewell-Linux-x64.tar.gz" writewell)
    ;;
  *) echo "Unsupported target: $TARGET" >&2; exit 2 ;;
esac