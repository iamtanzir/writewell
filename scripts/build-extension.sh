#!/usr/bin/env bash
# Builds the browser extensions into release/extension/.
#   chromium -> Chrome, Edge, Brave, Opera, Vivaldi, Arc
#   firefox  -> Firefox (desktop and Android)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="$PWD/release/extension"
rm -rf "$OUT" && mkdir -p "$OUT"
for target in chromium firefox; do
  dir="$OUT/$target"
  mkdir -p "$dir"
  cp -r dist-standalone/. "$dir/"
  cp platforms/extension/background.js "$dir/"
  node platforms/extension/build-manifest.mjs "$target" "$dir"
  (cd "$dir" && zip -qr "$OUT/Writewell-Extension-$target.zip" .)
done
echo "Extensions: $OUT"
