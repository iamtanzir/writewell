#!/usr/bin/env bash
# Builds the Safari Web Extension for macOS (Safari 16.4+) on macOS with Xcode.
# Output: release/safari/Writewell-Extension-safari-macOS.zip (container app + extension).
# Signs with Developer ID and notarizes when APPLE_CERTIFICATE (+ APPLE_ID,
# APPLE_PASSWORD, APPLE_TEAM_ID) are set; otherwise ad-hoc signs it.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
VERSION="$(node -p "require('./version.json').version")"
BUILD="$(node -p "require('./version.json').build")"
OUT="$ROOT/release/safari"
WORK="${WORK_DIR:-${RUNNER_TEMP:-/tmp}/writewell-safari}"
test -s dist-standalone/index.html
rm -rf "$WORK" "$OUT" && mkdir -p "$WORK/ext" "$OUT"
cp -r dist-standalone/. "$WORK/ext/"
cp platforms/extension/background.js "$WORK/ext/"
node platforms/extension/build-manifest.mjs safari "$WORK/ext"

xcrun safari-web-extension-converter "$WORK/ext" --project-location "$WORK/project" \
  --app-name Writewell --bundle-identifier com.tanzir.writewell.safari \
  --swift --macos-only --copy-resources --no-open --no-prompt --force

PROJ="$(find "$WORK/project" -maxdepth 3 -name '*.xcodeproj' | head -n1)"
test -n "$PROJ"
# Give the extension an identifier nested under the container app's.
python3 - "$PROJ/project.pbxproj" <<'PYEOF'
import re, sys
path = sys.argv[1]
text = open(path).read()
def fix(m):
    value = m.group(2).strip('"')
    new = "com.tanzir.writewell.safari.Extension" if "extension" in value.lower() else "com.tanzir.writewell.safari"
    return f"{m.group(1)}{new};"
text = re.sub(r"(PRODUCT_BUNDLE_IDENTIFIER = )([^;]+);", fix, text)
open(path, "w").write(text)
print(sorted(set(re.findall(r"PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);", text))))
PYEOF
SCHEME="$(xcodebuild -list -json -project "$PROJ" | python3 -c 'import json,sys; s=json.load(sys.stdin)["project"]["schemes"]; print(next(x for x in s if "Extension" not in x))')"

SIGNED=0
if [ -n "${APPLE_CERTIFICATE:-}" ]; then
  IDENTITY="$(bash "$ROOT/scripts/apple-keychain.sh" APPLE_CERTIFICATE APPLE_CERTIFICATE_PASSWORD | tail -n1)"
  SIGN=(CODE_SIGN_STYLE=Manual CODE_SIGN_IDENTITY="$IDENTITY" DEVELOPMENT_TEAM="${APPLE_TEAM_ID:-}"
        ENABLE_HARDENED_RUNTIME=YES OTHER_CODE_SIGN_FLAGS=--timestamp PROVISIONING_PROFILE_SPECIFIER=)
  SIGNED=1
else
  SIGN=(CODE_SIGN_STYLE=Manual CODE_SIGN_IDENTITY=- DEVELOPMENT_TEAM= PROVISIONING_PROFILE_SPECIFIER=)
fi

xcodebuild -project "$PROJ" -scheme "$SCHEME" -configuration Release \
  -destination 'generic/platform=macOS' -derivedDataPath "$WORK/derived" \
  MARKETING_VERSION="$VERSION" CURRENT_PROJECT_VERSION="$BUILD" MACOSX_DEPLOYMENT_TARGET=12.0 "${SIGN[@]}" build

APP="$WORK/derived/Build/Products/Release/Writewell.app"
test -d "$APP/Contents/PlugIns"
ls "$APP/Contents/PlugIns" | grep -q '\.appex$'
codesign --verify --deep --strict "$APP"

if [ "$SIGNED" = 1 ] && [ -n "${APPLE_ID:-}" ] && [ -n "${APPLE_PASSWORD:-}" ] && [ -n "${APPLE_TEAM_ID:-}" ]; then
  ditto -c -k --keepParent "$APP" "$WORK/notarize.zip"
  xcrun notarytool submit "$WORK/notarize.zip" --apple-id "$APPLE_ID" --password "$APPLE_PASSWORD" --team-id "$APPLE_TEAM_ID" --wait
  xcrun stapler staple "$APP"
  spctl --assess --type execute -vv "$APP"
fi

ditto -c -k --keepParent "$APP" "$OUT/Writewell-Extension-safari-macOS.zip"
echo "Safari extension: $OUT/Writewell-Extension-safari-macOS.zip (signed=$SIGNED)"
