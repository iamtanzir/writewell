#!/usr/bin/env bash
# Builds release/ios/Writewell-iOS.ipa (unsigned) on macOS with Xcode installed.
# Install it with a sideloading tool (AltStore, Sideloadly, TrollStore) which
# signs it with your own Apple ID, or sign it yourself for the App Store.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
OUT="$ROOT/release/ios"
WORK="${WORK_DIR:-${RUNNER_TEMP:-/tmp}/writewell-ios}"
APP="$WORK/Payload/Writewell.app"
rm -rf "$WORK" "$OUT" && mkdir -p "$APP/www" "$OUT"
SDK="$(xcrun --sdk iphoneos --show-sdk-path)"
xcrun --sdk iphoneos swiftc -parse-as-library -O -target arm64-apple-ios15.0 -sdk "$SDK" \
  platforms/ios/app/WritewellApp.swift -o "$APP/Writewell"
cp platforms/ios/app/Info.plist "$APP/Info.plist"
plutil -convert binary1 "$APP/Info.plist"
cp -r dist-standalone/. "$APP/www/"
sips -z 120 120 platforms/icons/icon-1024.png --out "$APP/AppIcon60x60@2x.png" >/dev/null
sips -z 180 180 platforms/icons/icon-1024.png --out "$APP/AppIcon60x60@3x.png" >/dev/null
sips -z 152 152 platforms/icons/icon-1024.png --out "$APP/AppIcon76x76@2x~ipad.png" >/dev/null
printf 'APPL????' > "$APP/PkgInfo"
(cd "$WORK" && zip -qry "$OUT/Writewell-iOS.ipa" Payload)
unzip -l "$OUT/Writewell-iOS.ipa" | grep -q 'Payload/Writewell.app/Writewell$'
echo "iOS app: $OUT/Writewell-iOS.ipa"
