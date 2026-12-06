#!/usr/bin/env bash
# Build a real Capacitor application. Android requires JDK 21/SDK 35; iOS requires macOS/Xcode.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
TARGET="${1:?usage: build-capacitor.sh android|ios}"
WORK="${WORK_DIR:-${RUNNER_TEMP:-/tmp}/writewell-capacitor}"
case "$TARGET" in android|ios) ;; *) exit 2 ;; esac
test -s dist-standalone/index.html
rm -rf "$WORK" && mkdir -p "$WORK/www" "$ROOT/release/$TARGET"
cp platforms/capacitor/package.json platforms/capacitor/capacitor.config.json "$WORK/"
cp -r dist-standalone/. "$WORK/www/"
cd "$WORK"
npm install --no-audit --no-fund
npx cap add "$TARGET"
npx cap sync "$TARGET"
if [ "$TARGET" = android ]; then
  # Keep launcher icons aligned with the shared app identity.
  python3 "$ROOT/scripts/native-icons.py" android "$ROOT/platforms/icons/icon-1024.png" "$WORK/android"
  cd android
  # Debug signing supports sideloading; stable update signing requires the owner's private key.
  bash gradlew assembleDebug --no-daemon --max-workers=2
  cp app/build/outputs/apk/debug/app-debug.apk "$ROOT/release/android/Writewell-Android.apk"
else
  python3 "$ROOT/scripts/native-icons.py" ios "$ROOT/platforms/icons/icon-1024.png" "$WORK/ios"
  xcodebuild -workspace ios/App/App.xcworkspace -scheme App -configuration Release \
    -destination 'generic/platform=iOS' -derivedDataPath "$WORK/derived" \
    CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY='' build
  mkdir -p "$WORK/package/Payload"
  cp -R "$WORK/derived/Build/Products/Release-iphoneos/App.app" "$WORK/package/Payload/Writewell.app"
  (cd "$WORK/package" && zip -qry "$ROOT/release/ios/Writewell-iOS.ipa" Payload)
  unzip -tq "$ROOT/release/ios/Writewell-iOS.ipa"
fi