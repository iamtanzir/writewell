#!/usr/bin/env bash
# Build a real Capacitor application. Android requires JDK 21/SDK 35; iOS requires macOS/Xcode.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
VERSION="$(node -p "require('./version.json').version")"
BUILD="$(node -p "require('./version.json').build")"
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
if [ "$TARGET" = android ]; then
  # Keep the installed app version aligned with version.json.
  sed -i.bak \
    -e "s/versionCode [0-9][0-9]*/versionCode $BUILD/" \
    -e "s/versionName \"[^\"]*\"/versionName \"$VERSION\"/" \
    android/app/build.gradle
  rm -f android/app/build.gradle.bak
  # Share-to-Writewell: the Capacitor template manifest has no SEND /
  # PROCESS_TEXT filters and its MainActivity ignores shared text. Inject
  # both so "Share → Check with Writewell" opens the checker pre-filled
  # (the web shell reads the ?text= query param).
  python3 - <<'PYEOF'
path = "android/app/src/main/AndroidManifest.xml"
s = open(path, encoding="utf-8").read()
idx = s.find(".MainActivity")
end = s.find("</activity>", idx)
assert idx > 0 and end > idx, "MainActivity not found in generated manifest"
act_start = s.rfind("<activity", 0, idx)
if "windowSoftInputMode" not in s[act_start:end]:
    name_end = s.find('"', s.find(".MainActivity", act_start)) + 1
    attr = ' android:windowSoftInputMode="adjustResize"'
    s = s[:name_end] + attr + s[name_end:]
    end += len(attr)
s = s[:end] + (
    '            <intent-filter android:label="Check with Writewell">\n'
    '                <action android:name="android.intent.action.SEND" />\n'
    '                <category android:name="android.intent.category.DEFAULT" />\n'
    '                <data android:mimeType="text/plain" />\n'
    '            </intent-filter>\n'
    '            <intent-filter android:label="Check with Writewell">\n'
    '                <action android:name="android.intent.action.PROCESS_TEXT" />\n'
    '                <category android:name="android.intent.category.DEFAULT" />\n'
    '                <data android:mimeType="text/plain" />\n'
    '            </intent-filter>\n'
    "        "
) + s[end:]
s = s.replace("adjustUnspecified", "adjustResize")
open(path, "w", encoding="utf-8").write(s)
print("injected share intent-filters into AndroidManifest.xml")
PYEOF
  cat > android/app/src/main/java/com/tanzir/writewell/MainActivity.java <<'EOF'
package com.tanzir.writewell;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

/** Writewell for Android — by Tanzir Ahmed. Capacitor shell + share handling. */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        applySharedText(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        applySharedText(intent);
    }

    private void applySharedText(Intent intent) {
        String text = sharedText(intent);
        if (text == null || text.isEmpty() || getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        if (text.length() > 20000) text = text.substring(0, 20000);
        String url = "https://localhost/?text=" + Uri.encode(text);
        webView.post(() -> webView.loadUrl(url));
    }

    private static String sharedText(Intent intent) {
        if (intent == null) return null;
        CharSequence text = null;
        if (Intent.ACTION_SEND.equals(intent.getAction())) {
            text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
        } else if (Intent.ACTION_PROCESS_TEXT.equals(intent.getAction())) {
            text = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT);
        }
        return text == null ? null : text.toString();
    }
}
EOF
fi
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
  # Archive build (Xcode .xcarchive), then package an IPA from it.
  ARCHIVE="$WORK/Writewell.xcarchive"
  xcodebuild -workspace ios/App/App.xcworkspace -scheme App -configuration Release \
    -destination 'generic/platform=iOS' -derivedDataPath "$WORK/derived" -archivePath "$ARCHIVE" \
    MARKETING_VERSION="$VERSION" CURRENT_PROJECT_VERSION="$BUILD" CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY='' archive
  test -d "$ARCHIVE/Products/Applications/App.app"
  mkdir -p "$WORK/package/Payload"
  APP="$WORK/package/Payload/Writewell.app"
  cp -R "$ARCHIVE/Products/Applications/App.app" "$APP"
  if [ -n "${IOS_CERTIFICATE:-}" ] && [ -n "${IOS_PROVISIONING_PROFILE:-}" ]; then
    # Sign for real devices with the owner's Apple Distribution certificate and profile.
    IDENTITY="$(bash "$ROOT/scripts/apple-keychain.sh" IOS_CERTIFICATE IOS_CERTIFICATE_PASSWORD | tail -n1)"
    printf '%s' "$IOS_PROVISIONING_PROFILE" | base64 --decode > "$APP/embedded.mobileprovision"
    security cms -D -i "$APP/embedded.mobileprovision" > "$WORK/profile.plist"
    BUNDLE_ID="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Info.plist")"
    python3 - "$WORK/profile.plist" "$WORK/entitlements.plist" "$BUNDLE_ID" <<'PYEOF'
import plistlib, sys
profile = plistlib.load(open(sys.argv[1], "rb"))
ent = profile["Entitlements"]
team = profile["TeamIdentifier"][0]
if ent.get("application-identifier", "").endswith("*"):
    ent["application-identifier"] = f"{team}.{sys.argv[3]}"
plistlib.dump(ent, open(sys.argv[2], "wb"))
PYEOF
    find "$APP" -depth \( -name '*.framework' -o -name '*.dylib' \) -print0 \
      | xargs -0 -I{} codesign --force --timestamp --sign "$IDENTITY" {}
    codesign --force --timestamp --sign "$IDENTITY" --entitlements "$WORK/entitlements.plist" "$APP"
    codesign --verify --deep --strict "$APP"
    echo "iOS: signed IPA"
  else
    echo "iOS: no signing certificate configured, IPA is unsigned"
  fi
  (cd "$WORK/package" && zip -qry "$ROOT/release/ios/Writewell-iOS.ipa" Payload)
  unzip -tq "$ROOT/release/ios/Writewell-iOS.ipa"
  (cd "$WORK" && ditto -c -k --keepParent Writewell.xcarchive "$ROOT/release/ios/Writewell-iOS.xcarchive.zip")
fi
